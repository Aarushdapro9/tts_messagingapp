import { parseFraction } from './practice.mjs';

const pick = (values, random) => values[Math.floor(random() * values.length)];
const integer = (min, max, random) =>
  min + Math.floor(random() * (max - min + 1));

// These original exercises are general revision, not verified exam questions.
// The generators perform fixed arithmetic only; student input is never executed.
export function makeMathQuestion(kind, random = Math.random) {
  if (kind === 'linear') {
    const x = integer(1, 12, random);
    const coefficient = integer(2, 6, random);
    const offset = integer(1, 9, random);
    const total = coefficient * x + offset;
    return {
      id: 'math-linear-01',
      prompt: `Solve ${coefficient}x + ${offset} = ${total}.`,
      answer: x,
      solution: `Subtract ${offset}: ${coefficient}x = ${total - offset}. Divide by ${coefficient}: x = ${x}.`,
    };
  }
  if (kind === 'percent') {
    const amount = integer(2, 20, random) * 20;
    const percent = pick([10, 20, 25, 50], random);
    return {
      id: 'math-percent-01',
      prompt: `Find ${percent}% of ${amount}.`,
      answer: (amount * percent) / 100,
      solution: `Multiply ${amount} by ${percent}/100 to get ${(amount * percent) / 100}.`,
    };
  }
  if (kind === 'pythagoras') {
    const [a, b, c] = pick(
      [
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
      ],
      random
    );
    return {
      id: 'math-pythagoras-01',
      prompt: `A right-angled triangle has shorter sides ${a} cm and ${b} cm. Find the hypotenuse in cm.`,
      answer: c,
      solution: `c² = ${a}² + ${b}² = ${c * c}, so c = ${c} cm.`,
    };
  }
  const denominator = pick([4, 5, 6, 8, 10, 12], random);
  const numeratorA = integer(1, denominator - 1, random);
  const numeratorB = integer(1, denominator - 1, random);
  const numerator = numeratorA + numeratorB;
  return {
    id: 'math-fraction-01',
    prompt: `Calculate ${numeratorA}/${denominator} + ${numeratorB}/${denominator}. Give a fraction or a decimal rounded to at least 3 decimal places.`,
    answer: numerator / denominator,
    solution: `The denominators are equal, so add the numerators: ${numerator}/${denominator}.`,
  };
}

export function checkMathAnswer(input, question) {
  const parsed = parseFraction(input);
  if (parsed === null || !Number.isFinite(parsed)) return null;
  return Math.abs(parsed - question.answer) <= 0.00051;
}

export function makeComputerQuestion(kind, random = Math.random) {
  if (kind === 'binary-addition') {
    const a = integer(1, 15, random);
    const b = integer(1, 15, random);
    return {
      id: 'cs-binary-addition-01',
      prompt: `Add the binary numbers ${a.toString(2)} and ${b.toString(2)}. Give the full binary result.`,
      answer: (a + b).toString(2),
      solution: `In decimal, ${a} + ${b} = ${a + b}; ${a + b} is ${(a + b).toString(2)} in binary.`,
    };
  }
  if (kind === 'trace') {
    const initial = integer(1, 8, random);
    const increment = integer(2, 6, random);
    const repeat = integer(2, 5, random);
    return {
      id: 'cs-trace-01',
      prompt: `x starts at ${initial}. Repeat ${repeat} times: x ← x + ${increment}. What is the final value of x?`,
      answer: String(initial + increment * repeat),
      solution: `Add ${increment} exactly ${repeat} times: ${initial} + ${repeat} × ${increment} = ${initial + increment * repeat}.`,
    };
  }
  const decimal = integer(1, 63, random);
  return {
    id: 'cs-binary-conversion-01',
    prompt: `Convert decimal ${decimal} to binary.`,
    answer: decimal.toString(2),
    solution: `${decimal} in binary is ${decimal.toString(2)}.`,
  };
}

export function checkComputerAnswer(input, question, kind) {
  const text = String(input).trim();
  if (kind === 'trace') {
    if (!/^\d+$/.test(text)) return null;
    return Number(text) === Number(question.answer);
  }
  if (!/^[01]+$/.test(text)) return null;
  // Leading zeroes do not change the represented value.
  return (
    text.replace(/^0+(?=.)/, '') === question.answer.replace(/^0+(?=.)/, '')
  );
}
