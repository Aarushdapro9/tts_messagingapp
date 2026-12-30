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
    id: 'trace-select-1', title: 'Selection in a loop',
    code: 'count ← 0\nFOR i ← 1 TO 3\n    IF i > 1 THEN\n        count ← count + 2\n    ENDIF\nNEXT i',
    column: 'count', inputs: [1, 2, 3], expected: [0, 2, 4],
    explanation: 'The condition is false for i = 1, then true for i = 2 and i = 3. The values are 0, 2 and 4.',
  },
  {
    id: 'trace-integer-1', title: 'Integer division',
    code: 'n ← 20\nFOR i ← 1 TO 3\n    n ← n DIV 2\nNEXT i',
    column: 'n', inputs: [1, 2, 3], expected: [10, 5, 2],
    explanation: 'DIV gives the integer quotient: 20 DIV 2 = 10, 10 DIV 2 = 5, and 5 DIV 2 = 2.',
  },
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

// Each circuit applies the left gate to A and B, then combines that output
// with C on the right. Keeping the circuit structure explicit keeps the drawn
// diagram and the evaluated answer in agreement.
export const CIRCUITS = Object.freeze([
  { id: 'and-or', left: 'AND', right: 'OR', a: 1, b: 0, c: 1 },
  { id: 'or-xor', left: 'OR', right: 'XOR', a: 1, b: 1, c: 1 },
  { id: 'xor-and', left: 'XOR', right: 'AND', a: 0, b: 1, c: 1 },
  { id: 'or-and', left: 'OR', right: 'AND', a: 0, b: 0, c: 1 },
]);

export function evaluateCircuit(circuit) {
  const gate = (name, a, b) => {
    if (![0, 1].includes(a) || ![0, 1].includes(b) || !['AND', 'OR', 'XOR'].includes(name)) throw new Error('Invalid circuit.');
    return name === 'AND' ? a & b : name === 'OR' ? a | b : a ^ b;
  };
  const intermediate = gate(circuit.left, circuit.a, circuit.b);
  return { intermediate, output: gate(circuit.right, intermediate, circuit.c) };
}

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
