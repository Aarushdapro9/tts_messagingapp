import test from 'node:test';
import assert from 'node:assert/strict';
import { CALCULATION_TEMPLATES, SCIENCE_CONTENT, SCIENCE_FLASHCARDS, SCIENCE_QUESTIONS, defaultScienceProgress, latestScienceAttempts, mergeScienceProgress, nextScienceReview, sanitiseScienceProgress, scienceContentForAward, scienceMockExpired, scienceReadiness, selectMockQuestions, smartSciencePlan, validateScienceContent } from './scienceRevision.js';
import { SCIENCE_EXTRA_QUESTION_PACK, SCIENCE_EXTRA_QUESTION_STATS } from './scienceExtraQuestions.js';

test('science content has unique stable ids, references and valid MCQ keys', () => {
  assert.equal(validateScienceContent(), true);
  assert.equal(SCIENCE_CONTENT.coverage.length, 172);
  assert.ok(SCIENCE_FLASHCARDS.every((card) => card.references.length && card.id));
  assert.ok(SCIENCE_QUESTIONS.filter((question) => question.type === 'mcq').every((question) => 'ABCD'.includes(question.answer)));
  assert.ok(SCIENCE_QUESTIONS.every((question) => question.references.length && question.sourceConcepts.length && question.difficulty));
});

test('science question batches meet the subject targets and include original practical/data formats', () => {
  for (const subject of ['Biology', 'Chemistry', 'Physics']) {
    const questions = SCIENCE_QUESTIONS.filter((item) => item.subject === subject);
    assert.ok(questions.length >= 150 && questions.length <= 170, `${subject} has ${questions.length} questions`);
    assert.ok(questions.some((item) => item.format === 'practical-investigation'));
    assert.ok(questions.some((item) => item.format === 'data-interpretation'));
  }
  assert.ok(SCIENCE_CONTENT.practicals.length >= 15);
  assert.ok(SCIENCE_CONTENT.graphDatasets.length >= 6);
  assert.ok(SCIENCE_CONTENT.mockBlueprints.length >= 5);
});

test('double award excludes extension while triple includes it and extension-only narrows it', () => {
  const double = scienceContentForAward('double'); const triple = scienceContentForAward('triple'); const extension = scienceContentForAward('triple', true);
  assert.ok(double.topics.every((topic) => topic.award !== 'extension'));
  assert.ok(triple.topics.length > double.topics.length);
  assert.ok(extension.topics.length > 0 && extension.topics.every((topic) => topic.award === 'extension'));
});

test('spaced repetition uses immediate relearn for again and grows a successful interval', () => {
  const now = Date.UTC(2026, 11, 20, 0, 0, 0);
  const again = nextScienceReview({ repetitions: 4, intervalDays: 7 }, 'again', now);
  const good = nextScienceReview({ repetitions: 1, intervalDays: 3 }, 'good', now);
  assert.equal(again.repetitions, 0); assert.equal(again.intervalDays, 10 / 1440);
  assert.ok(good.intervalDays >= 3); assert.ok(new Date(good.dueAt) > new Date(now));
});

test('science sync validates known question ids and merges idempotently', () => {
  const attempt = { id: 'attempt-1', questionId: 'sci-bio-001', topicId: 'bio-transport-cells', subject: 'Biology', correct: true, skipped: false, elapsedMs: 5000, completedAt: '2026-12-20T00:00:00.000Z' };
  const incoming = sanitiseScienceProgress({ attempts: [attempt, { ...attempt, id: 'bad', questionId: 'not-a-question' }], sessions: [{ id: 'session-1', total: 1, correct: 1, completedAt: attempt.completedAt }] });
  assert.equal(incoming.attempts.length, 1);
  const merged = mergeScienceProgress(incoming, incoming);
  assert.equal(merged.attempts.length, 1); assert.equal(merged.sessions.length, 1);
});

test('science mock state can be explicitly cleared by a newer synced update', () => {
  const previous = {
    ...defaultScienceProgress(),
    activeMock: { id: 'science-mock:old', blueprintId: 'mock-core-balanced-30', questionIds: ['sci-bio-001'], answers: {}, flags: [], index: 0, startedAt: '2026-12-21T10:00:00.000Z', savedAt: '2026-12-21T10:00:00.000Z' },
    activeMockUpdatedAt: '2026-12-21T10:00:00.000Z',
  };
  const cleared = mergeScienceProgress(previous, { ...previous, activeMock: null, activeMockUpdatedAt: '2026-12-21T10:01:00.000Z' });
  assert.equal(cleared.activeMock, null);
});

test('science content includes booklet-aligned evidence, original diagrams and validated calculation templates', () => {
  assert.ok(SCIENCE_CONTENT.requirements.length >= 15);
  assert.ok(SCIENCE_CONTENT.diagrams.every((diagram) => diagram.labels.length >= 3 && diagram.references.length));
  for (const template of CALCULATION_TEMPLATES) {
    const value = template.generate(37);
    assert.ok(Number.isFinite(value.value));
    assert.ok(value.steps.length >= 3);
  }
});

test('science progress preserves optional confidence while rejecting unrecognised values', () => {
  const attempt = { id: 'confidence-1', questionId: 'sci-bio-001', topicId: 'bio-transport-cells', subject: 'Biology', correct: false, completedAt: '2026-12-20T00:00:00.000Z', confidence: 'Very confident' };
  const cleaned = sanitiseScienceProgress({ attempts: [attempt, { ...attempt, id: 'confidence-2', confidence: 'certainly right' }] });
  assert.equal(cleaned.attempts[0].confidence, 'Very confident');
  assert.equal(cleaned.attempts[1].confidence, '');
});

test('readiness is transparent about insufficient evidence and Smart Revision chooses a bounded plan', () => {
  const empty = scienceReadiness('Physics');
  assert.equal(empty.status, 'Insufficient evidence');
  const plan = smartSciencePlan(sanitiseScienceProgress(), 45, 'double');
  assert.ok(plan.blocks.reduce((sum, block) => sum + block.minutes, 0) === 45);
  assert.ok(plan.reason.includes('evidence'));
});

test('every authored question is auditable and every practical/data activity is complete', () => {
  assert.equal(SCIENCE_QUESTIONS.length, 478);
  assert.equal(new Set(SCIENCE_QUESTIONS.map((item) => item.id)).size, SCIENCE_QUESTIONS.length);
  for (const question of SCIENCE_QUESTIONS) {
    assert.ok(question.prompt.trim() && question.answer && question.marks > 0 && question.markingPoints.length && question.format);
    if (question.type === 'mcq') assert.equal(question.options.length, 4);
  }
  assert.equal(SCIENCE_CONTENT.practicals.length, 24);
  for (const practical of SCIENCE_CONTENT.practicals) assert.ok(practical.variables && practical.safety && practical.activity && practical.observations && practical.graphInterpretation && practical.reliability && practical.accuracy && practical.improvements);
  for (const dataset of SCIENCE_CONTENT.graphDatasets) {
    assert.ok(dataset.axes.x.includes('/') && dataset.axes.y.includes('/') && dataset.data.length >= 4 && dataset.markingPoints.length >= 3);
    assert.ok(dataset.data.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y)));
  }
});

test('owner-supplied supplementary science pack is complete, correctly mapped and duplicate-free', () => {
  assert.equal(SCIENCE_EXTRA_QUESTION_STATS.total, 150);
  assert.deepEqual(SCIENCE_EXTRA_QUESTION_STATS.bySubject, { Biology: 50, Chemistry: 50, Physics: 50 });
  const expectedPages = {
    'Biology Double Concept Booklet 131.pdf': 72,
    'Biology Triple Concept Booklet 131.pdf': 18,
    'Chemistry Double Concept Booklet 131.pdf': 27,
    'Chemistry Triple Concept Booklet 131.pdf': 17,
    'Physics Double Concept Booklet 131.pdf': 27,
    'Physics Triple Concept Booklet 131.pdf': 11,
  };
  for (const question of SCIENCE_EXTRA_QUESTION_PACK) {
    assert.ok(question.topicId && question.sourceConcepts.length === 1);
    assert.ok(question.markingPoints.length && question.marks > 0);
    const [reference] = question.references;
    assert.ok(expectedPages[reference.file]);
    assert.ok(reference.pages.every((page) => Number.isInteger(page) && page >= 1 && page <= expectedPages[reference.file]));
    if (question.type === 'mcq') {
      assert.equal(question.options.length, 4);
      assert.ok('ABCD'.includes(question.answer));
    }
  }
  const fingerprints = SCIENCE_QUESTIONS.map((question) => `${question.subject}:${question.prompt.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}`);
  assert.equal(new Set(fingerprints).size, fingerprints.length);
});

test('all mock blueprints select their intended unique questions, include their declared formats and expire', () => {
  for (const blueprint of SCIENCE_CONTENT.mockBlueprints) {
    const selected = selectMockQuestions(SCIENCE_QUESTIONS, blueprint, defaultScienceProgress());
    assert.equal(selected.length, blueprint.questionCount, blueprint.id);
    assert.equal(new Set(selected.map((item) => item.id)).size, selected.length);
    for (const [subject, count] of Object.entries(blueprint.subjectMix)) assert.equal(selected.filter((item) => item.subject === subject).length, count);
    assert.ok(selected.every((item) => blueprint.formats.includes(item.format)));
    assert.equal(scienceMockExpired({ startedAt: '2026-12-21T00:00:00.000Z' }, blueprint, Date.parse('2026-12-21T00:00:00.000Z') + blueprint.durationMinutes * 60_000), true);
  }
});

test('readiness and Smart Revision use distinct-question evidence and prioritise unseen questions', () => {
  const first = SCIENCE_QUESTIONS.find((item) => item.subject === 'Physics');
  const later = { id: 'later', questionId: first.id, topicId: first.topicId, subject: 'Physics', correct: true, completedAt: '2026-12-21T02:00:00.000Z' };
  const progress = sanitiseScienceProgress({ attempts: [{ ...later, id: 'earlier', correct: false, completedAt: '2026-12-20T02:00:00.000Z' }, later] });
  assert.equal(latestScienceAttempts(progress).length, 1);
  const plan = smartSciencePlan(progress, 30, 'double');
  assert.ok(plan.recommendedQuestions.length >= 3);
  assert.ok(plan.recommendedQuestions.every((item) => item.id !== first.id) || plan.recommendedQuestions.length === 1);
});
