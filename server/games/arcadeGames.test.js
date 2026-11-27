import test from 'node:test';
import assert from 'node:assert/strict';
import { applyEightBallShot, applyFillerMove, applyKnockoutPlan, applyWordHuntWord, createEightBallState, createFillerState, createKnockoutState, createWordHuntState } from './arcadeGames.js';

test('Filler claims adjacent matching cells and alternates players', () => {
  const result = applyFillerMove(createFillerState(), 1, 'gold');
  assert.equal(result.nextPlayerMark, 2);
  assert.equal(result.state.playerColors[0], 'gold');
});

test('Word Hunt accepts a connected word only once', () => {
  const path = [{ row: 0, column: 0 }, { row: 0, column: 1 }, { row: 0, column: 2 }, { row: 0, column: 3 }];
  const result = applyWordHuntWord(createWordHuntState(), 1, path);
  assert.equal(result.state.found[0][0], 'STAR');
  assert.equal(result.nextPlayerMark, 1);
  assert.equal(applyWordHuntWord(result.state, 2, path).error, 'INVALID_ACTION');
});

test('Knockout resolves both four-seal plans on one icy shrinking island', () => {
  const opening = createKnockoutState();
  const firstPlans = opening.pieces.filter((piece) => piece.owner === 1).map((piece) => ({ pieceId: piece.id, angle: 0, power: .6 }));
  const secondPlans = opening.pieces.filter((piece) => piece.owner === 2).map((piece) => ({ pieceId: piece.id, angle: Math.PI, power: .6 }));
  const waiting = applyKnockoutPlan(opening, 1, firstPlans);
  assert.equal(waiting.nextPlayerMark, 2);
  const resolved = applyKnockoutPlan(waiting.state, 2, secondPlans);
  assert.equal(resolved.state.round, 1);
  assert.ok(resolved.state.islandRadius < 270);
  assert.equal(resolved.draw, undefined, 'a normal opening clash must not remove every penguin');
  assert.equal(resolved.state.pieces.length, 8, 'all eight penguins remain on the opening island');
});

test('8 Ball transfers momentum through an object ball instead of applying a one-off nudge', () => {
  const state = {
    balls: [
      { id: 'cue', x: 180, y: 300, kind: 'cue' },
      { id: 'ball-1', x: 260, y: 300, kind: 'solid' },
      { id: 'ball-2', x: 860, y: 440, kind: 'stripe' },
    ],
    pocketed: [[], []],
    assignments: [null, null],
    turnCount: 0,
  };
  const result = applyEightBallShot(state, 1, { angle: 0, power: .45 });
  const struckBall = result.state.balls.find((ball) => ball.id === 'ball-1');
  assert.ok(struckBall, 'the object ball remains in play for this straight shot');
  assert.ok(struckBall.x > 500, 'the struck ball rolls well beyond the old fixed 18px nudge');
  assert.equal(result.state.turnCount, 1);
});
