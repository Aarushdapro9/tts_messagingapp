import test from 'node:test';
import assert from 'node:assert/strict';
import { updateRecallCard } from './csRecall.js';

test('recall intervals grow and missed cards are scheduled sooner', () => {
  const now = Date.UTC(2026, 0, 1);
  const first = updateRecallCard(null, true, now);
  assert.equal(first.dueAt, '2026-01-02T00:00:00.000Z');
  const next = updateRecallCard(first, true, now);
  assert.equal(next.dueAt, '2026-01-04T00:00:00.000Z');
  const missed = updateRecallCard(next, false, now);
  assert.equal(missed.dueAt, '2026-01-01T00:10:00.000Z');
  assert.equal(missed.needsReview, true);
  assert.equal(updateRecallCard(missed, true, now).level, 1);
  assert.throws(() => updateRecallCard(null, 'true', now), /Invalid/);
});
