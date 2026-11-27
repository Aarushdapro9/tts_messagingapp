import test from 'node:test';
import assert from 'node:assert/strict';
import { applyDotsAndBoxesMove, createDotsAndBoxesState } from './dotsAndBoxes.js';

test('Dots and Boxes awards a completed box and gives the player another turn', () => {
  let state = createDotsAndBoxesState();
  [0, 3, 12].forEach((edge) => { state = applyDotsAndBoxesMove(state, 1, edge).state; });
  const result = applyDotsAndBoxesMove(state, 1, 13);
  assert.equal(result.state.boxes[0], 1);
  assert.deepEqual(result.state.scores, [1, 0]);
  assert.equal(result.nextPlayerMark, 1);
  assert.equal(applyDotsAndBoxesMove(result.state, 2, 13).error, 'INVALID_ACTION');
});
