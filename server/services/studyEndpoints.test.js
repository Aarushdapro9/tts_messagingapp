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
    'AI_EXAMINER_ENABLED',
    'AI_EXAMINER_FREE_TIER_CONFIRMED',
  ])
    delete process.env[key];
  const { initializeStore, updateDatabase, getDatabase } =
    await import('../storage/store.js');
  const { studyPlatform, defaultStudentState, validateCommitment } =
    await import('./studyPlatform.js');
  const { updateStudyTopicProgress, addStudyExam, saveStudyWorkspace, saveStudyHistorySession, saveStudyHistoryWorkshop, saveStudyHistoryMock, saveStudyHistoryPpq, submitStudyHistoryPpq, markStudyHistoryAnswer } =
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
  const disabledMark=response();
  await markStudyHistoryAnswer({...actor,body:{questionId:'depth-g6',answer:'example',consent:true}},disabledMark);
  assert.equal(disabledMark.code,503);
  assert.match(disabledMark.body.message,/disabled/i);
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
  const workshop = { revision: 0, drafts: { Germany: { comparison: 'A private answer', thesis: 'My argument' } } };
  const workshopSaved = response();
  await saveStudyHistoryWorkshop({ ...actor, body: { workshop } }, workshopSaved);
  assert.equal(workshopSaved.code, 200);
  assert.equal(workshopSaved.body.state.revisionProgress.historyWorkshop.revision, 1);
  assert.equal(workshopSaved.body.state.revisionProgress.historyWorkshop.drafts.Germany.thesis, 'My argument');
  assert.equal(workshopSaved.body.state.revisionProgress.historySession.answers['hist-mcq-g-01'], 0);
  const conflict = response();
  await saveStudyHistoryWorkshop({ ...actor, body: { workshop } }, conflict);
  assert.equal(conflict.code, 409);
  const unapprovedDraft = response();
  await saveStudyHistoryWorkshop({ rootUserId:'unknown', rootUser:{email:'unknown@example.invalid'}, body:{workshop} }, unapprovedDraft);
  assert.notEqual(unapprovedDraft.code, 200);
  assert.equal((await getDatabase()).studyPlatform.studentStates.b.revisionProgress.historyWorkshop, undefined);
  const mock = {paper:'depth',startedAt:Date.now(),revision:0,index:0,answers:{'depth-g6':'My response'},flags:{},marks:{},submitted:false};
  const savedMock=response();
  await saveStudyHistoryMock({...actor,body:{mock}},savedMock);
  assert.equal(savedMock.code,200);
  assert.equal(savedMock.body.state.revisionProgress.historyMock.answers['depth-g6'],'My response');
  assert.equal(savedMock.body.state.revisionProgress.historyWorkshop.drafts.Germany.thesis,'My argument');
  const staleMock=response();
  await saveStudyHistoryMock({...actor,body:{mock}},staleMock);
  assert.equal(staleMock.code,409);
  const invalidMock=response();
  await saveStudyHistoryMock({...actor,body:{mock:{...mock,revision:1,marks:{'depth-g6':7}}}},invalidMock);
  assert.equal(invalidMock.code,400);
  const replaced=response();
  await saveStudyHistoryMock({...actor,body:{mock:{...mock,paper:'russia',startedAt:mock.startedAt+1,revision:1,answers:{'russia-6':'New answer'}}}},replaced);
  assert.equal(replaced.code,200);
  assert.equal(replaced.body.state.revisionProgress.historyMockArchive[0].answers['depth-g6'],'My response');
  assert.equal(replaced.body.state.revisionProgress.historyMock.answers['russia-6'],'New answer');
  const ppq={revision:0,drafts:{'2024-jun-g3a':{answer:'My private answer',mark:4}}};
  const ppqSaved=response();
  await saveStudyHistoryPpq({...actor,body:{ppq}},ppqSaved);
  assert.equal(ppqSaved.code,200);
  assert.equal(ppqSaved.body.state.revisionProgress.historyPpq.drafts['2024-jun-g3a'].answer,'My private answer');
  const ppqConflict=response();
  await saveStudyHistoryPpq({...actor,body:{ppq}},ppqConflict);
  assert.equal(ppqConflict.code,409);
  const invalidPpq=response();
  await saveStudyHistoryPpq({...actor,body:{ppq:{revision:1,drafts:{'2024-jun-g3a':{answer:'x',mark:7}}}}},invalidPpq);
  assert.equal(invalidPpq.code,400);
  const expandedPpq=response();
  await saveStudyHistoryPpq({...actor,body:{ppq:{revision:1,drafts:{...ppq.drafts,'2024-jun-r-ra2b':{answer:'Regional answer',mark:3},'2023-jun-g3a':{answer:'Earlier paper'}}}}},expandedPpq);
  assert.equal(expandedPpq.code,200);
  assert.equal(expandedPpq.body.state.revisionProgress.historyPpq.drafts['2024-jun-g3a'].answer,'My private answer');
  assert.equal(expandedPpq.body.state.revisionProgress.historyPpq.drafts['2024-jun-r-ra2b'].mark,3);
  const attempt={id:'attempt-12345678',questionId:'2023-jun-r-ra2b',answer:'A first answer',mark:3};
  const attemptResponse=response();
  await submitStudyHistoryPpq({...actor,body:{attempt}},attemptResponse);
  assert.equal(attemptResponse.code,200);
  assert.equal(attemptResponse.body.state.revisionProgress.historyPpqAttempts.length,1);
  const retried=response();
  await submitStudyHistoryPpq({...actor,body:{attempt}},retried);
  assert.equal(retried.body.state.revisionProgress.historyPpqAttempts.length,1);
  const duplicate=response();
  await submitStudyHistoryPpq({...actor,body:{attempt:{...attempt,answer:'different'}}},duplicate);
  assert.equal(duplicate.code,409);
  const anonymousAttempt=response();
  await submitStudyHistoryPpq({rootUserId:'unknown',rootUser:{email:'unknown@example.invalid'},body:{attempt}},anonymousAttempt);
  assert.notEqual(anonymousAttempt.code,200);
  assert.equal((await getDatabase()).studyPlatform.studentStates.b.revisionProgress.historyPpqAttempts,undefined);
  assert.equal((await getDatabase()).studyPlatform.studentStates.b.revisionProgress.historyPpq,undefined);
  assert.equal((await getDatabase()).studyPlatform.studentStates.b.revisionProgress.historyMock,undefined);
  await updateDatabase((db)=>{studyPlatform(db).studentStates.a.revisionProgress.historyMock.submitted=true;});
  const originalFetch=globalThis.fetch;
  process.env.AI_EXAMINER_ENABLED='true';
  process.env.AI_EXAMINER_FREE_TIER_CONFIRMED='true';
  process.env.CLOUDFLARE_ACCOUNT_ID='a'.repeat(32);
  process.env.CLOUDFLARE_AI_TOKEN='test-only';
  process.env.GROQ_API_KEY='test-only';
  let providerCalls=0;
  globalThis.fetch=async()=>{providerCalls++;return providerCalls===1 ? {ok:false,status:429} : {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify({mark:3,maximum:6,level:2,explanation:'Some knowledge shown.',strengths:['Relevant point'],weaknesses:['Limited detail'],factualInaccuracies:[],missingAnalysis:[],improvements:['Develop the features'],nextActivity:'Review 1917.',confidence:'low',annotations:[{category:'accurate_evidence',quote:'New answer',comment:'Relevant response.'}]})}}]})};};
  try {
    const noConsent=response();
    await markStudyHistoryAnswer({...actor,body:{questionId:'russia-6',answer:'New answer'}},noConsent);
    assert.equal(noConsent.code,400);
    assert.equal(providerCalls,0);
    const ownerDisabled=response();
    await markStudyHistoryAnswer({...actor,body:{questionId:'russia-6',answer:'New answer',consent:true}},ownerDisabled);
    assert.equal(ownerDisabled.code,503);
    assert.equal(providerCalls,0);
    await updateDatabase((db)=>{studyPlatform(db).settings.examiner.enabled=true;});
    const denied=response();
    await markStudyHistoryAnswer({...actor,body:{questionId:'russia-6',answer:'New answer',consent:true}},denied);
    assert.equal(denied.code,403);
    assert.equal(providerCalls,0);
    await updateDatabase((db)=>{studyPlatform(db).settings.examiner.allowedUsers=['a'];});
    const marked=response();
    await markStudyHistoryAnswer({...actor,body:{questionId:'russia-6',answer:'New answer',consent:true}},marked);
    assert.equal(marked.code,200);
    assert.equal(marked.body.provider,'groq');
    assert.equal(marked.body.feedback.mark,3);
    assert.equal(marked.body.state.revisionProgress.historyAiAttempts[0].feedback.mark,3);
    assert.equal(((await getDatabase()).studyPlatform.studentStates.b.revisionProgress.historyAiAttempts || []).length,0);
    assert.equal((await getDatabase()).studyPlatform.examinerUsage.users.a,2);
    await updateDatabase((db)=>{studyPlatform(db).settings.examiner.dailyLimit=2;});
    const exhausted=response();
    await markStudyHistoryAnswer({...actor,body:{questionId:'russia-6',answer:'New answer',consent:true}},exhausted);
    assert.equal(exhausted.code,429);
    assert.equal(providerCalls,2);
  } finally {
    globalThis.fetch=originalFetch;
    for(const key of ['AI_EXAMINER_ENABLED','AI_EXAMINER_FREE_TIER_CONFIRMED','CLOUDFLARE_ACCOUNT_ID','CLOUDFLARE_AI_TOKEN','GROQ_API_KEY']) delete process.env[key];
  }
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
