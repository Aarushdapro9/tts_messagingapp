import test from 'node:test';
import assert from 'node:assert/strict';
import { applyArcheryShot, applyBasketballShot, applyCheckersMove, applyCrazyEightsAction, applyCupPongShot, applyDartsThrow, applyGomokuMove, applyMancalaMove, applyReversiMove, applySeaBattleShot, createArcheryState, createBasketballState, createCheckersState, createCrazyEightsState, createCupPongState, createDartsState, createGomokuState, createMancalaState, createReversiState, createSeaBattleState, projectClassicGameState } from './classicGames.js';

test('Gomoku declares five connected stones', () => {
  let state = createGomokuState();
  for (let column = 0; column < 4; column += 1) state = applyGomokuMove(state, 1, 4, column).state;
  const result = applyGomokuMove(state, 1, 4, 4);
  assert.equal(result.completed, true); assert.equal(result.winnerMark, 1);
});

test('Reversi flips captured disks and Mancala makes a legal move', () => {
  const reversi = applyReversiMove(createReversiState(), 1, 2, 3);
  assert.equal(reversi.state.board[3][3], 1);
  assert.equal(applyMancalaMove(createMancalaState(), 1, 0).state.turnCount, 1);
});

test('Checkers opens with a legal diagonal move', () => {
  const result = applyCheckersMove(createCheckersState(), 1, { row: 5, column: 0 }, { row: 4, column: 1 });
  assert.equal(result.state.board[4][1], 1);
});

test('Sea Battle hides the opposing fleet and records shots', () => {
  const result = applySeaBattleShot(createSeaBattleState(), 1, 0, 6);
  const view = projectClassicGameState('sea-battle', result.state, 1);
  assert.equal(view.fleets, undefined); assert.equal(view.ownFleet.length, 13); assert.equal(view.opponentHits.includes('0:6'), true);
});

test('Crazy Eights has concealed opposing hands and a legal draw', () => {
  const state = createCrazyEightsState(); const view = projectClassicGameState('crazy-eights', state, 1);
  assert.equal(view.hand.length, 7); assert.equal(view.opponentCount, 7); assert.equal(view.hands, undefined);
  assert.equal(applyCrazyEightsAction(state, 1, 'DRAW').state.hands[0].length, 8);
});

test('Darts and Archery score server-validated target shots', () => {
  const darts = applyDartsThrow(createDartsState(), 1, 0, 0);
  assert.equal(darts.state.scores[0], 251);
  const archery = applyArcheryShot(createArcheryState(), 1, 0, 0);
  assert.equal(archery.state.scores[0], 10);
});

test('Basketball and Cup Pong save server-calculated shots', () => {
  assert.equal(applyBasketballShot(createBasketballState(), 1, 0, 0).state.scores[0], 3);
  const pong = applyCupPongShot(createCupPongState(), 1, -.35, -.32);
  assert.equal(pong.state.cups[1][0], false);
});
