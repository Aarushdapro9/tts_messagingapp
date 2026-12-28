import test from 'node:test';
import assert from 'node:assert/strict';
import { PROCESS_FLASHCARDS, PROCESS_NOTES } from './CSProcesses.mjs';

test('the supplied process notes and flashcards are complete and uniquely numbered', () => {
  assert.equal(PROCESS_NOTES.length, 47);
  assert.equal(PROCESS_FLASHCARDS.length, 65);
  assert.equal(new Set(PROCESS_NOTES.map((note) => note.id)).size, 47);
  for (const note of PROCESS_NOTES) assert.ok(note.title && note.meta && note.steps.length >= 2 && note.avoid);
  for (const card of PROCESS_FLASHCARDS) assert.ok(card.length === 3 && card.every((value) => typeof value === 'string' && value.trim()));
  assert.match(PROCESS_NOTES[0].title, /DNS/);
  assert.match(PROCESS_FLASHCARDS[1][1], /fetch.*decode.*execute/i);
  assert.match(PROCESS_FLASHCARDS[0][2], /resolver/i);
  assert.match(PROCESS_FLASHCARDS[0][2], /^• /);
  assert.doesNotMatch(PROCESS_FLASHCARDS[0][2], /(?:^|\n)\? /);
});
