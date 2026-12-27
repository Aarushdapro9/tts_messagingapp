import test from 'node:test';
import assert from 'node:assert/strict';
import { historyPracticeQuestions, historyPracticeSummary } from './historyPractice.mjs';

test('practice summary scores only selected multiple-choice answers and counts written work', () => {
  const mcq = historyPracticeQuestions.find((item) => item.format === 'mcq');
  const written = historyPracticeQuestions.find((item) => item.format === 'written');
  const result = historyPracticeSummary({ [mcq.id]: mcq.answer, [written.id]: 'My explanation' });
  assert.equal(result.correct, 1);
  assert.equal(result.marked, 1);
  assert.equal(result.total, 12);
  assert.equal(result.written, 1);
  assert.equal(historyPracticeSummary({ [mcq.id]: (mcq.answer + 1) % 4 }).correct, 0);
});
