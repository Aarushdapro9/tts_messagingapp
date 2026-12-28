import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

test('student topic updates and exam additions are isolated and preserve existing work', async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'quest9-study-test-'));
  process.env.DATA_FILE = path.join(directory, 'database.json');
  for (const key of [
    'SUPABASE_URL',
    'SUPABASE_SERVICE_ROLE_KEY',
    'BLOB_READ_WRITE_TOKEN',
    'BLOB_STORE_ID',
    'VERCEL_OIDC_TOKEN',
  ])
    delete process.env[key];
  const { initializeStore, updateDatabase, getDatabase } =
    await import('../storage/store.js');
  const { studyPlatform, defaultStudentState, validateCommitment } =
    await import('./studyPlatform.js');
  const { updateStudyTopicProgress, addStudyExam, saveStudyWorkspace, saveStudyHistorySession } =
    await import('../controllers/study.js');
  await initializeStore();
  const day = new Date().toISOString().slice(0, 10);
  await updateDatabase((db) => {
    const platform = studyPlatform(db);
    platform.memberships.push(
      { userId: 'a', status: 'approved' },
      { userId: 'b', status: 'approved' }
    );
    const state = defaultStudentState();
    state.profile.subjects = ['History'];
    state.settings.preferredStart = '16:00';
    state.settings.preferredEnd = '21:00';
    state.tasks = [
      {
        id: 'existing',
        date: day,
        start: '16:00',
        end: '16:45',
        duration: 45,
        title: 'History revision',
        subject: 'History',
        generated: true,
      },
    ];
    platform.studentStates.a = state;
    platform.studentStates.b = defaultStudentState();
  });
  const response = () => ({
    code: 200,
    status(code) {
      this.code = code;
      return this;
    },
    json(value) {
      this.body = value;
      return this;
    },
  });
  const actor = { rootUserId: 'a', rootUser: { email: 'a@example.invalid' } };
  const staleSnapshot = (await getDatabase()).studyPlatform.studentStates.a;
  const first = response();
  await updateStudyTopicProgress(
    { ...actor, params: { unitId: 'history-1' }, body: { status: 'learning' } },
    first
  );
  assert.equal(first.code, 200);
  const staleSave = response();
  await saveStudyWorkspace({ ...actor, body: { state: staleSnapshot } }, staleSave);
  assert.equal(staleSave.code, 409);
  const startedAt = Date.now();
  const historySession = { startedAt, updatedAt: startedAt, index: 0, answers: { 'hist-mcq-g-01': 0 }, flags: {}, selfMarks: {}, submitted: false };
  const historySaved = response();
  await saveStudyHistorySession({ ...actor, body: { session: historySession } }, historySaved);
  assert.equal(historySaved.code, 200);
  assert.equal(historySaved.body.state.revisionProgress.historySession.revision, 1);
  assert.equal(historySaved.body.state.revisionProgress.historySession.answers['hist-mcq-g-01'], 0);
  const staleHistory = response();
  await saveStudyHistorySession({ ...actor, body: { session: { ...historySession, startedAt: startedAt - 2, updatedAt: startedAt - 1 } } }, staleHistory);
  assert.equal(staleHistory.code, 409);
  const sameTimestampConflict = response();
  await saveStudyHistorySession({ ...actor, body: { session: { ...historySession, answers: { 'hist-mcq-g-01': 1 } } } }, sameTimestampConflict);
  assert.equal(sameTimestampConflict.code, 409);
  const second = response();
  await updateStudyTopicProgress(
    { ...actor, params: { unitId: 'history-2' }, body: { status: 'review' } },
    second
  );
  assert.deepEqual(second.body.state.revisionProgress.topics, {
    'history-1': 'learning',
    'history-2': 'review',
  });
  const exam = {
    id: 'test-paper',
    subject: 'History',
    paper: 'Practice',
    date: day,
    time: '16:00',
    duration: 60,
  };
  const invalidDate = response();
  await addStudyExam({ ...actor, body: { exam: { ...exam, date: '2027-02-30' } } }, invalidDate);
  assert.equal(invalidDate.code, 400);
  const added = response();
  await addStudyExam({ ...actor, body: { exam } }, added);
  assert.equal(added.code, 200);
  assert.equal(added.body.state.exams.length, 1);
  assert.ok(
    added.body.state.tasks.find((task) => task.id === 'existing').start >=
      '17:00'
  );
  const duplicateWindow = response();
  await addStudyExam(
    { ...actor, body: { exam: { ...exam, id: 'other-paper', time: '16:30' } } },
    duplicateWindow
  );
  assert.equal(duplicateWindow.code, 400);
  assert.match(duplicateWindow.body.message, /overlaps History/);
  await updateDatabase((db) => {
    studyPlatform(db).studentStates.a.commitments.push(
      validateCommitment({
        name: 'Meal',
        start: '18:00',
        end: '18:30',
        date: day,
        recurrence: 'once',
        travelMinutes: 15,
      })
    );
  });
  const protectedTime = response();
  await addStudyExam(
    {
      ...actor,
      body: {
        exam: { ...exam, id: 'meal-paper', time: '17:50', duration: 30 },
      },
    },
    protectedTime
  );
  assert.equal(protectedTime.code, 400);
  assert.match(protectedTime.body.message, /protected Meal/);
  const other = response();
  await updateStudyTopicProgress(
    {
      rootUserId: 'b',
      rootUser: { email: 'b@example.invalid' },
      params: { unitId: 'history-1' },
      body: { status: 'learning' },
    },
    other
  );
  assert.equal(other.code, 400);
  const unapproved = response();
  await saveStudyHistorySession({ rootUserId: 'unapproved', rootUser: { email: 'unapproved@example.invalid' }, body: { session: historySession } }, unapproved);
  assert.ok(unapproved.code >= 400);
  const studentWithoutHistory = response();
  await saveStudyHistorySession({ rootUserId: 'b', rootUser: { email: 'b@example.invalid' }, body: { session: historySession } }, studentWithoutHistory);
  assert.equal(studentWithoutHistory.code, 400);
  process.env.OWNER_EMAIL = 'owner@example.invalid';
  const ownerHistory = response();
  await saveStudyHistorySession({ rootUserId: 'owner', rootUser: { email: 'owner@example.invalid' }, body: { session: historySession } }, ownerHistory);
  assert.equal(ownerHistory.code, 200);
  const database = await getDatabase();
  assert.deepEqual(
    studyPlatform(database).studentStates.b.revisionProgress.topics,
    {}
  );
});
