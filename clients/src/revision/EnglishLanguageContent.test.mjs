import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ENGLISH_LANGUAGE_PASSAGES,
  ENGLISH_LANGUAGE_READING_ACTIVITIES,
  ENGLISH_LANGUAGE_WRITTEN_ACTIVITIES,
  ENGLISH_LANGUAGE_WRITING_PROMPTS,
} from './EnglishLanguageContent.mjs';

test('English Language activities reference original passages and include usable guidance', () => {
  const entries = [...ENGLISH_LANGUAGE_PASSAGES, ...ENGLISH_LANGUAGE_READING_ACTIVITIES, ...ENGLISH_LANGUAGE_WRITTEN_ACTIVITIES, ...ENGLISH_LANGUAGE_WRITING_PROMPTS];
  assert.equal(new Set(entries.map((entry) => entry.id)).size, entries.length);
  assert.equal(ENGLISH_LANGUAGE_PASSAGES.length, 2);
  const passageIds = new Set(ENGLISH_LANGUAGE_PASSAGES.map((passage) => passage.id));
  assert.ok(ENGLISH_LANGUAGE_PASSAGES.every((passage) => passage.text.length >= 3 && passage.title));
  for (const activity of [...ENGLISH_LANGUAGE_READING_ACTIVITIES, ...ENGLISH_LANGUAGE_WRITTEN_ACTIVITIES]) {
    assert.ok(activity.prompt && activity.passageIds.length);
    assert.ok(activity.passageIds.every((id) => passageIds.has(id)));
  }
  for (const question of ENGLISH_LANGUAGE_READING_ACTIVITIES) {
    assert.equal(question.options.length, 4);
    assert.ok(Number.isInteger(question.answer) && question.answer >= 0 && question.answer < 4);
    assert.ok(question.explanation);
  }
  for (const activity of [...ENGLISH_LANGUAGE_WRITTEN_ACTIVITIES, ...ENGLISH_LANGUAGE_WRITING_PROMPTS]) {
    assert.ok(activity.guidance.length >= 2);
  }
  assert.ok(ENGLISH_LANGUAGE_WRITTEN_ACTIVITIES.some((activity) => activity.passageIds.length === 2));
});
