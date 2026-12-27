// General original practice utilities.

export function convertInteger(value, base) {
  const text = String(value).trim();
  const patterns = { 2: /^[01]+$/, 10: /^\d+$/, 16: /^[\da-f]+$/i };
  if (!patterns[base] || !patterns[base].test(text)) return null;
  const number = parseInt(text, base);
  if (!Number.isSafeInteger(number)) return null;
  return {
    decimal: String(number),
    binary: number.toString(2),
    hexadecimal: number.toString(16).toUpperCase(),
  };
}

export function parseFraction(value) {
  const text = String(value).trim();
  if (/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)) return Number(text);
  const match = text.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  if (!match || Number(match[2]) === 0) return null;
  const result = Number(match[1]) / Number(match[2]);
  return Number.isFinite(result) ? result : null;
}

export function logicGate(gate, a, b) {
  if (gate === 'NOT') return !a;
  if (gate === 'AND') return a && b;
  if (gate === 'OR') return a || b;
  if (gate === 'XOR') return a !== b;
  return null;
}
