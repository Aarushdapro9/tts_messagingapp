import test from 'node:test';
import assert from 'node:assert/strict';
import { TRACE_EXERCISES, CIRCUITS, evaluateCircuit, truthTable, markTruthTable, markTrace } from './CSExtra.mjs';

test('truth tables cover all inputs with correct outputs', () => {
  assert.deepEqual(truthTable('AND').map((row) => row.output), [0, 0, 0, 1]);
  assert.deepEqual(truthTable('OR').map((row) => row.output), [0, 1, 1, 1]);
  assert.deepEqual(truthTable('XOR').map((row) => row.output), [0, 1, 1, 0]);
  assert.deepEqual(truthTable('NOT').map((row) => row.output), [1, 0]);
  assert.throws(() => truthTable('unknown'), /Unknown/);
});

test('circuit diagram calculations match each sequence of gates', () => {
  assert.deepEqual(CIRCUITS.map(evaluateCircuit), [
    { intermediate: 0, output: 1 }, { intermediate: 1, output: 0 },
    { intermediate: 1, output: 1 }, { intermediate: 0, output: 0 },
  ]);
  assert.throws(() => evaluateCircuit({ left: 'invalid', right: 'AND', a: 0, b: 0, c: 0 }), /Invalid/);
});

test('truth table marking distinguishes blanks, invalid answers and wrong answers', () => {
  assert.deepEqual(markTruthTable('AND', ['0', '', '2', '1']), { completed: 2, correct: 2, total: 4 });
  assert.deepEqual(markTruthTable('XOR', ['0', '0', '1', '0']), { completed: 4, correct: 3, total: 4 });
});

test('fixed pseudocode traces mark each iteration and reject non-integers', () => {
  for (const exercise of TRACE_EXERCISES) {
    const values = exercise.expected.map(String);
    assert.deepEqual(markTrace(exercise, values), { completed: 3, correct: 3, total: 3 });
    assert.deepEqual(markTrace(exercise, ['', '1.5', values[2]]), { completed: 1, correct: 1, total: 3 });
    assert.deepEqual(markTrace(exercise, ['alert(1)', values[1], values[2]]), { completed: 2, correct: 2, total: 3 });
  }
  assert.throws(() => markTrace(null, []), /Unknown/);
});
