import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateQuest9Summary, completeQuest, generateQuestState, regenerateFutureQuestPlan, validateQuestState } from './quest9.js';

test('Quest 9 generates concrete daily quests for the complete preparation window', () => {
  const state = generateQuestState();
  const dates = new Set(state.quests.map((quest) => quest.date));
  assert.equal(dates.has('2026-11-30'), true);
  assert.equal(dates.has('2027-02-04'), true);
  assert.equal(state.subjects.length, 11);
  assert.equal(state.exams.length, 18);
  assert.equal(state.planVersion, 6);
  assert.deepEqual(state.habits, {});
  assert.deepEqual(state.rewards, []);
  assert.deepEqual(state.scienceProgress.attempts, []);
  assert.ok(state.quests.every((quest) => quest.instructions.length && quest.subtasks.length && quest.xp > 0));
  assert.doesNotThrow(() => validateQuestState(state));
  const holidayMinutes = state.quests.filter((quest) => quest.date === '2026-12-14' && !quest.fixed).reduce((total, quest) => total + quest.duration, 0);
  assert.equal(holidayMinutes, 345);
  const mathsFamilyBlocks = state.quests.filter((quest) => quest.date === '2026-12-14' && quest.studyGroup === 'Mathematics & Further Mathematics' && !quest.fixed);
  assert.equal(mathsFamilyBlocks.length <= 1, true);
});

test('Quest 9 keeps weekend academic tasks after 6pm and protects daily Anki', () => {
  const state = generateQuestState();
  const weekendTasks = state.quests.filter((quest) => ['2026-12-05', '2026-12-06'].includes(quest.date) && !quest.id.startsWith('anki-'));
  assert.ok(weekendTasks.every((quest) => quest.start >= '18:00'));
  assert.ok(state.quests.filter((quest) => quest.id.startsWith('anki-')).every((quest) => quest.start === '22:00' && quest.end === '22:15'));
});

test('Quest 9 treats holiday weekends as holiday study days', () => {
  const state = generateQuestState({ holidayStart: '2026-12-13', holidayEnd: '2027-01-03', intensity: 'intensive' });
  const holidaySunday = state.quests.filter((quest) => quest.date === '2026-12-13' && !quest.fixed);
  assert.ok(holidaySunday.some((quest) => quest.start === '09:30'));
  assert.doesNotThrow(() => validateQuestState(state));
});

test('Quest 9 awards XP exactly once and reverses it when a task is reopened', () => {
  const state = generateQuestState();
  const quest = state.quests.find((item) => !item.id.startsWith('anki-'));
  completeQuest(state, quest.id, true);
  const awarded = calculateQuest9Summary(state).xp;
  completeQuest(state, quest.id, true);
  assert.equal(calculateQuest9Summary(state).xp, awarded);
  completeQuest(state, quest.id, false);
  assert.equal(calculateQuest9Summary(state).xp, 0);
});

test('Quest 9 regenerates future work without discarding completed evidence', () => {
  const state = generateQuestState();
  state.habits['2026-12-01'] = { Anki: true };
  state.rewards.push('focus-badge');
  const quest = state.quests.find((item) => item.date === '2026-12-15' && !item.fixed);
  completeQuest(state, quest.id, true);
  const regenerated = regenerateFutureQuestPlan(state, { holidayEnd: '2027-01-10' }, '2026-11-30');
  assert.equal(regenerated.settings.holidayEnd, '2027-01-10');
  assert.equal(regenerated.quests.find((item) => item.id === quest.id).completed, true);
  assert.equal(calculateQuest9Summary(regenerated).xp, quest.xp);
  assert.equal(regenerated.habits['2026-12-01'].Anki, true);
  assert.deepEqual(regenerated.rewards, ['focus-badge']);
});

test('Quest 9 keeps Economics MCQ progress when a study plan is regenerated', () => {
  const state = generateQuestState();
  state.economicsPractice = {
    attempts: [{ questionId: 'paper-11-q1', correct: true, topic: 'Economic development' }],
    sessions: [{ id: 'economics-session-1', total: 1, correct: 1 }],
    dailyChallenges: { '2026-12-16': 1 },
  };
  const regenerated = regenerateFutureQuestPlan(state, { intensity: 'recovery' }, '2026-12-16');
  assert.deepEqual(regenerated.economicsPractice, state.economicsPractice);
  assert.doesNotThrow(() => validateQuestState(regenerated));
});

test('Quest 9 keeps Science Revision progress when a study plan is regenerated', () => {
  const state = generateQuestState();
  state.scienceProgress = { version: 1, flashcards: { 'card-bio-life-cells-1': { repetitions: 1 } }, attempts: [{ id: 'science-attempt-1' }], sessions: [{ id: 'science-session-1' }], topicEvidence: {}, dailyChallenges: {} };
  const regenerated = regenerateFutureQuestPlan(state, { intensity: 'recovery' }, '2026-12-16');
  assert.deepEqual(regenerated.scienceProgress, state.scienceProgress);
  assert.doesNotThrow(() => validateQuestState(regenerated));
});
