import test from 'node:test';
import assert from 'node:assert/strict';
import { convertInteger, parseFraction, logicGate } from './practice.mjs';
test('converts valid integers and rejects invalid digits and unsafe numbers', () => {
  assert.deepEqual(convertInteger('FF', 16), {
    decimal: '255',
    binary: '11111111',
    hexadecimal: 'FF',
  });
  assert.equal(convertInteger('102', 2), null);
  assert.equal(convertInteger('9007199254740992', 10), null);
  assert.equal(convertInteger('', 10), null);
});
test('accepts equivalent numeric forms and rejects invalid fractions', () => {
  assert.equal(parseFraction('17/12'), 17 / 12);
  assert.equal(parseFraction('1.25'), 5 / 4);
  assert.equal(parseFraction('1/0'), null);
  assert.equal(parseFraction('1/2/3'), null);
});
test('logic gates produce the expected truth tables', () => {
  for (const [a, b, and, or, xor] of [
    [false, false, false, false, false],
    [false, true, false, true, true],
    [true, false, false, true, true],
    [true, true, true, true, false],
  ]) {
    assert.equal(logicGate('AND', a, b), and);
    assert.equal(logicGate('OR', a, b), or);
    assert.equal(logicGate('XOR', a, b), xor);
    assert.equal(logicGate('NOT', a, b), !a);
  }
  assert.equal(logicGate('invalid', false, false), null);
});
