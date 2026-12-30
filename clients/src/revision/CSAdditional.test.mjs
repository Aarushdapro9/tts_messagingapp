import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPUTER_SCIENCE_TOPICS } from './CSContent.mjs';
import { withAdditionalCSQuestions } from './CSAdditional.mjs';

test('additional CS questions cover every existing topic without duplicates', () => {
  const topics = withAdditionalCSQuestions(COMPUTER_SCIENCE_TOPICS);
  const ids = new Set();
  assert.equal(topics.length, 13);
  for (const topic of topics) {
    assert.equal(topic.questions.length, 5);
    for (const q of topic.questions) {
      assert.ok(!ids.has(q.id)); ids.add(q.id);
      assert.equal(new Set(q.options).size, 4);
      assert.ok(q.answer >= 0 && q.answer < 4 && q.explanation);
    }
  }
  assert.equal(ids.size, 65);
});
