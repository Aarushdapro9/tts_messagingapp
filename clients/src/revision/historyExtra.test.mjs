import test from 'node:test';
import assert from 'node:assert/strict';
import { historyExtraNotes, historyExtraQuestions, historyExtraTimeline } from './historyExtra.mjs';
import { historyRevisionQuestions } from './historyContent.mjs';

test('additional History material has unique IDs, balanced coverage and usable guidance', () => {
  const all = [...historyRevisionQuestions, ...historyExtraQuestions, ...historyExtraNotes, ...historyExtraTimeline];
  assert.equal(new Set(all.map((entry) => entry.id)).size, all.length);
  for (const topic of ['Germany', 'Cold War', 'Russia']) {
    const questions = historyExtraQuestions.filter((entry) => entry.topic === topic);
    assert.equal(questions.length, 12);
    assert.equal(questions.filter((entry) => entry.format === 'mcq').length, 6);
    assert.equal(questions.filter((entry) => entry.format === 'written').length, 6);
    assert.equal(historyExtraNotes.filter((entry) => entry.topic === topic).length, 4);
    assert.equal(historyExtraTimeline.filter((entry) => entry.topic === topic).length, 3);
  }
  for (const question of historyExtraQuestions) {
    assert.ok(question.prompt && question.guidance.length);
    if (question.format === 'mcq') {
      assert.equal(question.options.length, 4);
      assert.ok(question.answer >= 0 && question.answer < question.options.length);
      assert.ok(question.explanation);
    }
  }
  assert.ok(historyExtraTimeline.every((entry) => entry.year && entry.context && entry.consequence));
});
