import test from 'node:test';
import assert from 'node:assert/strict';
import { applyChessMove, createChessState } from './chessGame.js';

test('Chess validates turns and retains a legal opening move', () => {
  const opening = createChessState();
  const result = applyChessMove(opening, 1, 'e2', 'e4');
  assert.equal(result.nextPlayerMark, 2);
  assert.equal(result.state.lastMove.san, 'e4');
  assert.equal(applyChessMove(result.state, 1, 'd2', 'd4').error, 'INVALID_ACTION');
});
