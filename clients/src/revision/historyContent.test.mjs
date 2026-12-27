import test from 'node:test';
import assert from 'node:assert/strict';
import {
  historyRevisionQuestions,
  historyTimeline,
} from './historyContent.mjs';

test('history content has unique stable identifiers and complete marking guidance', () => {
  const ids = historyRevisionQuestions.map((question) => question.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids.length, 24);
  for (const question of historyRevisionQuestions) {
    assert.ok(['Germany', 'Cold War', 'Russia'].includes(question.topic));
    assert.ok(question.prompt && question.guidance.length);
    if (question.format === 'mcq') {
      assert.equal(question.options.length, 4);
      assert.ok(
        Number.isInteger(question.answer) &&
          question.answer >= 0 &&
          question.answer < 4
      );
      assert.ok(question.explanation);
    }
  }
  assert.equal(
    new Set(historyTimeline.map((item) => item.id)).size,
    historyTimeline.length
  );
  assert.ok(
    historyTimeline.every(
      (item) => item.year && item.context && item.consequence
    )
  );
});
