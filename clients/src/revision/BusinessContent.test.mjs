import test from 'node:test';
import assert from 'node:assert/strict';
import { BUSINESS_TOPICS, BUSINESS_CALCULATIONS, businessTopic, markBusinessAnswer, markBusinessCalculation } from './BusinessContent.mjs';

test('all seven business topic groups contain notes, questions and written guidance', () => {
  assert.deepEqual(BUSINESS_TOPICS.map((topic) => topic.id), ['objectives', 'location-success', 'people', 'finance-cashflow', 'break-even', 'accounts', 'marketing']);
  for (const topic of BUSINESS_TOPICS) {
    assert.equal(businessTopic(topic.id), topic);
    assert.ok(topic.notes.length >= 2);
    assert.ok(topic.questions.length >= 2);
    assert.ok(topic.written.prompt && topic.written.points.length >= 3);
  }
  assert.equal(businessTopic('unknown'), null);
});

test('multiple-choice questions have unique identifiers, four options and valid marking', () => {
  const questions = BUSINESS_TOPICS.flatMap((topic) => topic.questions);
  assert.equal(questions.length, 15);
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);
  for (const question of questions) {
    assert.equal(question.options.length, 4);
    assert.ok(question.explanation);
    assert.equal(markBusinessAnswer(question, question.answer), true);
    assert.equal(markBusinessAnswer(question, (question.answer + 1) % 4), false);
    assert.equal(markBusinessAnswer(question, null), null);
    assert.equal(markBusinessAnswer(question, 4), null);
  }
});

test('cash flow, break-even and gross profit calculation keys match arithmetic', () => {
  assert.deepEqual(BUSINESS_CALCULATIONS.map((item) => item.answer), [500 + 1200 - 950, 10000 / (25 - 15), 8000 - 5500]);
  assert.equal(new Set(BUSINESS_CALCULATIONS.map((item) => item.id)).size, 3);
  for (const item of BUSINESS_CALCULATIONS) {
    assert.equal(markBusinessCalculation(item, String(item.answer)), true);
    assert.equal(markBusinessCalculation(item, String(item.answer + 1)), false);
    assert.equal(markBusinessCalculation(item, ''), null);
    assert.equal(markBusinessCalculation(item, '$500'), null);
    assert.ok(item.solution);
  }
});
