import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPUTER_SCIENCE_TOPICS } from './CSContent.mjs';

test('Computer Science topics provide unique questions with complete answers and written guidance', () => {
  const ids = new Set();
  assert.equal(COMPUTER_SCIENCE_TOPICS.length, 13);
  assert.ok(COMPUTER_SCIENCE_TOPICS.some((topic) => topic.paper === 1));
  assert.ok(COMPUTER_SCIENCE_TOPICS.some((topic) => topic.paper === 2));
  for (const topic of COMPUTER_SCIENCE_TOPICS) {
    assert.ok(topic.name && topic.notes.length && topic.written.prompt);
    assert.ok(topic.written.points.length >= 2);
    assert.ok(!ids.has(topic.id));
    ids.add(topic.id);
    assert.equal(topic.questions.length, 3);
    for (const question of topic.questions) {
      assert.ok(!ids.has(question.id));
      ids.add(question.id);
      assert.equal(question.options.length, 4);
      assert.equal(new Set(question.options).size, 4);
      assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < 4);
      assert.ok(question.explanation);
    }
  }
});
