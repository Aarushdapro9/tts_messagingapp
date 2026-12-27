import test from 'node:test';
import assert from 'node:assert/strict';
import { GEOGRAPHY_TOPICS, geographyTopic, markGeographyAnswer } from './GeographyContent.mjs';

test('all seven broad AW4 geography headings have notes, questions and written guidance', () => {
  assert.deepEqual(GEOGRAPHY_TOPICS.map((topic) => topic.id), ['rivers', 'coasts', 'tectonics', 'populations', 'cities', 'development', 'economies']);
  for (const topic of GEOGRAPHY_TOPICS) {
    assert.equal(geographyTopic(topic.id), topic);
    assert.ok(topic.notes.length >= 2);
    assert.equal(topic.questions.length, 2);
    assert.ok(topic.written.prompt && topic.written.points.length >= 3);
  }
  assert.equal(geographyTopic('not-a-topic'), null);
});

test('all original questions have unique identifiers and valid answer mappings', () => {
  const questions = GEOGRAPHY_TOPICS.flatMap((topic) => topic.questions);
  assert.equal(questions.length, 14);
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);
  for (const question of questions) {
    assert.equal(question.options.length, 4);
    assert.ok(question.explanation);
    assert.equal(markGeographyAnswer(question, question.answer), true);
    assert.equal(markGeographyAnswer(question, (question.answer + 1) % 4), false);
    assert.equal(markGeographyAnswer(question, null), null);
    assert.equal(markGeographyAnswer(question, 4), null);
  }
});

test('definitions and answer keys for core concepts are correct', () => {
  const question = (id) => GEOGRAPHY_TOPICS.flatMap((topic) => topic.questions).find((item) => item.id === id);
  for (const [id, expected] of [
    ['geo-river-01', 'The inner bank'],
    ['geo-tectonics-01', 'One plate descending beneath another'],
    ['geo-population-01', 'Births and deaths'],
    ['geo-development-01', 'Health, education and income'],
    ['geo-economies-01', 'Manufacturing furniture from timber'],
  ]) {
    const item = question(id);
    assert.equal(item.options[item.answer], expected);
  }
});
