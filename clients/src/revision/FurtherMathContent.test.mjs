import test from 'node:test';
import assert from 'node:assert/strict';
import { makeFurtherMathProblem, markFurtherMathAnswer } from './FurtherMathContent.mjs';

test('generated equation solutions satisfy the original equations', () => {
  for (const value of [0, 0.2, 0.5, 0.99]) {
    const question = makeFurtherMathProblem('algebra', () => value);
    const { coefficient, offset, rightHandSide } = question.parameters;
    assert.equal(coefficient * (question.answer - offset), rightHandSide);
    assert.equal(markFurtherMathAnswer(question, String(question.answer)), true);
    assert.equal(markFurtherMathAnswer(question, String(question.answer + 1)), false);
  }
});

test('function values, gradients and positive roots agree with their definitions', () => {
  for (const value of [0, 0.2, 0.5, 0.99]) {
    const fn = makeFurtherMathProblem('function', () => value);
    assert.equal(fn.answer, fn.parameters.slope * fn.parameters.input + fn.parameters.intercept);
    const gradient = makeFurtherMathProblem('gradient', () => value);
    const { x1, y1, x2, y2 } = gradient.parameters;
    assert.notEqual(x1, x2);
    assert.equal(gradient.answer, (y2 - y1) / (x2 - x1));
    const root = makeFurtherMathProblem('quadratic', () => value);
    assert.ok(root.answer > 0);
    assert.equal(root.answer ** 2, root.parameters.radicand);
    for (const item of [fn, gradient, root]) {
      assert.ok(item.solution);
      assert.equal(markFurtherMathAnswer(item, String(item.answer)), true);
      assert.equal(markFurtherMathAnswer(item, String(item.answer + 1)), false);
    }
  }
});

test('answer validation accepts equivalent fractions and rejects invalid input', () => {
  const question = { answer: 2 };
  assert.equal(markFurtherMathAnswer(question, '4/2'), true);
  assert.equal(markFurtherMathAnswer(question, '2.0'), true);
  assert.equal(markFurtherMathAnswer(question, '1/0'), null);
  assert.equal(markFurtherMathAnswer(question, ''), null);
  assert.equal(markFurtherMathAnswer(null, '2'), null);
});
