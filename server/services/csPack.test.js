import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CS_PACK_IDS } from './csPackIds.js';
import { updateRecallRating } from './csRecall.js';

test('revision pack has stable unique IDs, expected sections and matched process notes', async () => {
  const pack = JSON.parse(await readFile(new URL('../../clients/src/revision/csRevisionPack.json', import.meta.url), 'utf8'));
  assert.equal(pack.cards.length, 365);
  assert.equal(new Set(pack.cards.map((card) => card.id)).size, 365);
  assert.deepEqual(new Set(pack.cards.map((card) => card.id)), CS_PACK_IDS);
  for (const [type, count] of Object.entries({ process: 86, knowledge: 204, calculation: 55, exam_practice: 20 })) assert.equal(pack.cards.filter((card) => card.type === type).length, count);
  assert.deepEqual(new Set(pack.processNotes.map((note) => note.cardId)), new Set(pack.cards.filter((card) => card.type === 'process').map((card) => card.id)));
});

test('ratings schedule spaced review without disturbing legacy progress', () => {
  const now = Date.UTC(2026, 0, 1);
  const good = updateRecallRating(null, 'good', now);
  assert.equal(good.level, 1);
  assert.equal(Date.parse(good.dueAt) - now, 86400000);
  const easy = updateRecallRating(good, 'easy', now);
  assert.equal(easy.level, 3);
  const again = updateRecallRating(easy, 'again', now);
  assert.equal(again.level, 0);
  assert.equal(again.needsReview, true);
  assert.equal(Date.parse(again.dueAt) - now, 600000);
  assert.throws(() => updateRecallRating(good, 'invalid', now));
});
