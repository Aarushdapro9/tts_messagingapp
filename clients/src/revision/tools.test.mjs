import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkComputerAnswer,
  checkMathAnswer,
  makeComputerQuestion,
  makeMathQuestion,
} from './tools.mjs';

test('mathematics generators produce checkable answers across their range', () => {
  for (const kind of ['fraction', 'linear', 'percent', 'pythagoras']) {
    for (const seed of [0, 0.17, 0.5, 0.99]) {
      const question = makeMathQuestion(kind, () => seed);
      assert.equal(checkMathAnswer(String(question.answer), question), true);
      assert.equal(
        checkMathAnswer(String(question.answer + 1), question),
        false
      );
      assert.equal(checkMathAnswer('1/0', question), null);
      assert.ok(question.solution);
    }
  }
});

test('equivalent fractions and rounded decimals are accepted', () => {
  const question = { answer: 2 / 3 };
  assert.equal(checkMathAnswer('4/6', question), true);
  assert.equal(checkMathAnswer('0.667', question), true);
  assert.equal(checkMathAnswer('0.66', question), false);
  assert.equal(checkMathAnswer('2/0', question), null);
});

test('computer science answers validate binary syntax and decimal trace values', () => {
  for (const kind of ['conversion', 'binary-addition', 'trace']) {
    for (const seed of [0, 0.3, 0.99]) {
      const question = makeComputerQuestion(kind, () => seed);
      assert.equal(checkComputerAnswer(question.answer, question, kind), true);
      assert.equal(checkComputerAnswer('not a number', question, kind), null);
      if (kind !== 'trace') {
        assert.equal(
          checkComputerAnswer(`000${question.answer}`, question, kind),
          true
        );
        assert.equal(checkComputerAnswer('102', question, kind), null);
      }
    }
  }
});
