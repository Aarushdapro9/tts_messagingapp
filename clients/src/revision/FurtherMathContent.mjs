import { parseFraction } from './practice.mjs';

// Original, general practice. The school source specifies unit numbers rather
// than detailed Further Mathematics topics; this is not confirmed mock scope.
const int = (minimum, maximum, random) => minimum + Math.floor(random() * (maximum - minimum + 1));

export function makeFurtherMathProblem(kind, random = Math.random) {
  if (kind === 'function') {
    const slope = int(2, 6, random);
    const intercept = int(1, 9, random);
    const input = int(1, 8, random);
    const answer = slope * input + intercept;
    return {
      id: 'fmath-function-linear-01', kind,
      prompt: `If f(x) = ${slope}x + ${intercept}, find f(${input}).`,
      answer,
      solution: `Substitute ${input} for x: f(${input}) = ${slope} × ${input} + ${intercept} = ${answer}.`,
      parameters: { slope, intercept, input },
    };
  }
  if (kind === 'gradient') {
    const x1 = int(1, 6, random);
    const y1 = int(1, 6, random);
    const changeX = int(1, 4, random);
    const gradient = int(1, 5, random);
    const x2 = x1 + changeX;
    const y2 = y1 + gradient * changeX;
    return {
      id: 'fmath-coordinate-gradient-01', kind,
      prompt: `Find the gradient of the line through (${x1}, ${y1}) and (${x2}, ${y2}).`,
      answer: gradient,
      solution: `Gradient = change in y ÷ change in x = (${y2} − ${y1}) ÷ (${x2} − ${x1}) = ${gradient}.`,
      parameters: { x1, y1, x2, y2 },
    };
  }
  if (kind === 'quadratic') {
    const root = int(2, 12, random);
    const radicand = root * root;
    return {
      id: 'fmath-quadratic-positive-root-01', kind,
      prompt: `Solve x² = ${radicand}, given that x > 0.`,
      answer: root,
      solution: `Taking the positive square root gives x = √${radicand} = ${root}. The negative root is excluded by x > 0.`,
      parameters: { radicand },
    };
  }
  const coefficient = int(2, 6, random);
  const offset = int(1, 8, random);
  const answer = int(1, 12, random);
  const rightHandSide = coefficient * (answer - offset);
  return {
    id: 'fmath-algebra-brackets-01', kind: 'algebra',
    prompt: `Solve ${coefficient}(x − ${offset}) = ${rightHandSide}.`,
    answer,
    solution: `Divide by ${coefficient}: x − ${offset} = ${rightHandSide / coefficient}. Add ${offset}: x = ${answer}.`,
    parameters: { coefficient, offset, rightHandSide },
  };
}

export function markFurtherMathAnswer(problem, input) {
  if (!problem || !Number.isFinite(problem.answer)) return null;
  const parsed = parseFraction(input);
  return parsed === null || !Number.isFinite(parsed)
    ? null
    : Math.abs(parsed - problem.answer) < 1e-9;
}
