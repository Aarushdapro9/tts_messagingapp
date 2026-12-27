// Original revision exercises. The traces are fixed worked examples: no code
// supplied by a student is evaluated or executed.
export const GATES = Object.freeze(['AND', 'OR', 'XOR', 'NOT']);

export function truthTable(gate) {
  if (!GATES.includes(gate)) throw new Error('Unknown logic gate.');
  const inputs = gate === 'NOT' ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
  return inputs.map(([a, b]) => ({
    a,
    ...(gate === 'NOT' ? {} : { b }),
    output: gate === 'NOT' ? 1 - a : gate === 'AND' ? a & b : gate === 'OR' ? a | b : a ^ b,
  }));
}

export function markTruthTable(gate, answers) {
  const rows = truthTable(gate);
  const values = Array.isArray(answers) ? answers : [];
  const completed = rows.filter((_, index) => values[index] === '0' || values[index] === '1').length;
  const correct = rows.filter((row, index) => values[index] === String(row.output)).length;
  return { completed, correct, total: rows.length };
}

export const TRACE_EXERCISES = Object.freeze([
  {
    id: 'trace-total-1',
    title: 'Accumulating a total',
    code: 'total ← 0\nFOR i ← 1 TO 3\n    total ← total + i\nNEXT i',
    column: 'total',
    inputs: [1, 2, 3],
    expected: [1, 3, 6],
    explanation: 'Start at 0; add 1, then 2, then 3. The totals are 1, 3 and 6.',
  },
  {
    id: 'trace-double-1',
    title: 'Repeated doubling',
    code: 'x ← 2\nFOR i ← 1 TO 3\n    x ← x * 2\nNEXT i',
    column: 'x',
    inputs: [1, 2, 3],
    expected: [4, 8, 16],
    explanation: 'Starting from 2, each pass doubles the previous value: 4, then 8, then 16.',
  },
  {
    id: 'trace-countdown-1',
    title: 'Countdown',
    code: 'score ← 10\nFOR i ← 1 TO 3\n    score ← score - 3\nNEXT i',
    column: 'score',
    inputs: [1, 2, 3],
    expected: [7, 4, 1],
    explanation: 'Starting from 10, subtract 3 on each pass: 7, then 4, then 1.',
  },
]);

export function markTrace(exercise, answers) {
  if (!exercise || !Array.isArray(exercise.expected)) throw new Error('Unknown trace exercise.');
  const values = Array.isArray(answers) ? answers : [];
  let completed = 0;
  let correct = 0;
  exercise.expected.forEach((expected, index) => {
    const value = String(values[index] ?? '').trim();
    if (/^-?\d+$/.test(value) && Number.isSafeInteger(Number(value))) {
      completed += 1;
      if (Number(value) === expected) correct += 1;
    }
  });
  return { completed, correct, total: exercise.expected.length };
}
