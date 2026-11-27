import test from 'node:test';
import assert from 'node:assert/strict';
import { applyConnectFourMove, createConnectFourState } from './connectFour.js';

test('Connect Four drops tokens, rejects full columns, and detects a horizontal win', () => {
  let state = createConnectFourState();
  [[1, 0], [2, 6], [1, 1], [2, 6], [1, 2], [2, 6], [1, 3]].forEach(([mark, column]) => {
    const result = applyConnectFourMove(state, mark, column);
    state = result.state;
  });
  assert.equal(state.winner, 1);
  assert.equal(state.board[5][3], 1);
  assert.equal(applyConnectFourMove({ ...createConnectFourState(), board: Array.from({ length: 6 }, () => [1, 0, 0, 0, 0, 0, 0]) }, 2, 0).error, 'INVALID_ACTION');
});
