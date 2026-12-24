import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AW4_MOCK_CURRICULUM,
  commitmentConflicts,
  commitmentOccurrences,
  createStudyPlatform,
  defaultStudentState,
  entitlementFor,
  generateStudentPlan,
  membershipIsActive,
  sanitiseStudentState,
  validateCommitment,
} from './studyPlatform.js';
import { activeStudyRole } from '../middleware/studyAccess.js';

test('AW4 curriculum contains the protected History and PE mock units', () => {
  const history = AW4_MOCK_CURRICULUM.subjects.find(
    (item) => item.subject === 'History'
  );
  const pe = AW4_MOCK_CURRICULUM.subjects.find(
    (item) => item.subject === 'GCSE Physical Education'
  );
  assert.ok(
    history.units.some((item) => item.name.includes('Bolshevik Revolution'))
  );
  assert.ok(history.units.some((item) => item.name.includes('detente')));
  assert.deepEqual(
    pe.units.map((item) => item.name),
    ['Component 1', 'Component 2']
  );
});

test('commitment buffers detect clashes and cancelled recurring occurrences are honoured', () => {
  const state = defaultStudentState();
  state.commitments = [
    validateCommitment({
      name: 'Maths tuition',
      category: 'Private tuition',
      start: '16:00',
      end: '17:00',
      recurrence: 'weekly',
      weekdays: [1],
      startDate: '2026-12-01',
      travelMinutes: 20,
    }),
  ];
  const candidate = validateCommitment({
    name: 'Sports',
    category: 'Sports training',
    start: '17:10',
    end: '18:00',
    recurrence: 'weekly',
    weekdays: [1],
    startDate: '2026-12-01',
  });
  assert.equal(commitmentConflicts(state, candidate).length > 0, true);
  state.cancelledOccurrences.push({
    commitmentId: state.commitments[0].id,
    date: '2026-12-21',
  });
  assert.equal(commitmentOccurrences(state, '2026-12-21').length, 0);
});

test('protected commitments block generated work and validation rejects manual overlap', () => {
  const state = defaultStudentState();
  state.profile.subjects = ['History'];
  state.settings.preferredStart = '16:00';
  state.settings.preferredEnd = '19:00';
  state.commitments = [
    validateCommitment({
      name: 'Dinner',
      category: 'Meal',
      start: '17:00',
      end: '18:00',
      recurrence: 'daily',
      startDate: '2026-12-01',
      fixed: true,
    }),
  ];
  const plan = generateStudentPlan(state, AW4_MOCK_CURRICULUM, '2026-12-21', 1);
  assert.equal(plan.tasks.length > 0, true);
  assert.equal(
    plan.tasks.every((task) => task.end <= '17:00' || task.start >= '18:00'),
    true
  );
  assert.throws(
    () =>
      sanitiseStudentState({
        ...state,
        tasks: [
          {
            id: 'bad',
            date: '2026-12-21',
            start: '17:15',
            end: '17:45',
            title: 'Overlapping revision',
          },
        ],
      }),
    /overlaps protected Dinner/
  );
});

test('regeneration preserves completed and unaffected unfinished revision sessions', () => {
  const state = defaultStudentState();
  state.profile.subjects = ['History'];
  state.tasks = [
    {
      id: 'done',
      date: '2026-12-21',
      start: '16:00',
      end: '16:30',
      duration: 30,
      title: 'Completed',
      completed: true,
      generated: true,
    },
    {
      id: 'keep',
      date: '2026-12-22',
      start: '16:00',
      end: '16:30',
      duration: 30,
      title: 'Keep me',
      completed: false,
      generated: true,
    },
  ];
  const plan = generateStudentPlan(state, AW4_MOCK_CURRICULUM, '2026-12-21', 2);
  assert.ok(plan.tasks.some((task) => task.id === 'done'));
  assert.ok(plan.tasks.some((task) => task.id === 'keep'));
});

test('new student timetable fills availability without overlapping completed work, exams or buffered commitments', () => {
  const state = defaultStudentState();
  state.profile.subjects = ['History', 'Physics'];
  state.settings.preferredStart = '16:00';
  state.settings.preferredEnd = '22:00';
  state.tasks = [
    {
      id: 'done',
      date: '2026-12-21',
      start: '16:00',
      end: '16:30',
      duration: 30,
      completed: true,
      generated: true,
    },
  ];
  state.exams = [{ subject: 'Physics', date: '2026-12-21', time: '18:00' }];
  state.commitments = [
    validateCommitment({
      name: 'Tuition',
      start: '17:00',
      end: '17:30',
      recurrence: 'once',
      date: '2026-12-21',
      travelMinutes: 15,
    }),
  ];
  const plan = generateStudentPlan(state, AW4_MOCK_CURRICULUM, '2026-12-21', 1);
  const added = plan.tasks.filter((task) => task.id !== 'done');
  assert.ok(added.length >= 2);
  assert.ok(
    added.every(
      (task) =>
        task.start >= '16:30' &&
        (task.end <= '16:45' || task.start >= '17:45') &&
        (task.end <= '18:00' || task.start >= '20:00')
    )
  );
  assert.ok(
    added.every(
      (task) => ['History', 'Physics'].includes(task.subject) && task.unitId
    )
  );
  for (let i = 1; i < added.length; i++)
    assert.ok(added[i - 1].end <= added[i].start);
  assert.equal(plan.tasks.find((task) => task.id === 'done').completed, true);
});

test('moves a displaced session without losing its identity or content', () => {
  const state = defaultStudentState();
  state.profile.subjects = ['History'];
  state.tasks = [
    {
      id: 'move-me',
      date: '2026-12-21',
      start: '16:30',
      end: '17:15',
      duration: 45,
      title: 'My revision',
      subject: 'History',
      generated: true,
    },
  ];
  state.commitments = [
    validateCommitment({
      name: 'Lesson',
      start: '16:30',
      end: '17:30',
      recurrence: 'once',
      date: '2026-12-21',
    }),
  ];
  const plan = generateStudentPlan(state, AW4_MOCK_CURRICULUM, '2026-12-21', 1);
  assert.equal(
    plan.tasks.find((task) => task.id === 'move-me').title,
    'My revision'
  );
  assert.ok(plan.tasks.find((task) => task.id === 'move-me').start >= '17:30');
});

test('each student begins with isolated progress and commitments', () => {
  const first = defaultStudentState();
  const second = defaultStudentState();
  first.progress.studyMinutes = 90;
  first.commitments.push(
    validateCommitment({
      name: 'Private lesson',
      category: 'Private tuition',
      start: '16:00',
      end: '17:00',
      date: '2026-12-21',
      recurrence: 'once',
    })
  );
  assert.equal(second.progress.studyMinutes, 0);
  assert.equal(second.commitments.length, 0);
  assert.deepEqual(second.economicsPractice, {
    attempts: [],
    sessions: [],
    dailyChallenges: {},
  });
});

test('study plan entitlements stay private to an approved membership', () => {
  const platform = createStudyPlatform();
  const free = {
    status: 'approved',
    planId: 'free',
    featureOverrides: {},
  };
  const pro = {
    status: 'approved',
    planId: 'pro_monthly',
    featureOverrides: {},
  };
  assert.equal(entitlementFor(platform, free).science, false);
  assert.equal(entitlementFor(platform, pro).science, true);
  assert.equal(membershipIsActive({ ...pro, expiresAt: '2020-01-01' }), false);
  assert.equal(entitlementFor(platform, pro, true).mocks, true);
});

test('expired or revoked Study administrators cannot retain administrative access', () => {
  assert.equal(
    activeStudyRole({
      status: 'approved',
      role: 'administrator',
      expiresAt: '2020-01-01',
    }),
    null
  );
  assert.equal(
    activeStudyRole({ status: 'revoked', role: 'administrator' }),
    null
  );
  assert.equal(
    activeStudyRole({ status: 'approved', role: 'administrator' }),
    'administrator'
  );
});
