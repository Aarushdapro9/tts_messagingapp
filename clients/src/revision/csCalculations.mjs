// Original deterministic exercises. Ranges are deliberately small enough to solve by hand.
const bin = (n) => n.toString(2).padStart(8, '0');
const digit = (random, min, max) => min + Math.floor(random() * (max - min + 1));
export function makeCalculation(kind, random = Math.random) {
  const a = digit(random, 16, 120), b = digit(random, 1, 15);
  switch (kind) {
    case 'denary-binary': return { question: `Convert denary ${a} to 8-bit binary.`, expected: bin(a), format: 'binary8', worked: `${a} in binary is ${bin(a)}.` };
    case 'binary-denary': return { question: `Convert binary ${bin(a)} to denary.`, expected: String(a), format: 'integer', worked: `${bin(a)} is ${a} in denary.` };
    case 'hexadecimal': return { question: `Convert denary ${a} to hexadecimal.`, expected: a.toString(16).toUpperCase(), format: 'hex', worked: `${a} in hexadecimal is ${a.toString(16).toUpperCase()}.` };
    case 'twos-complement': return { question: `Represent ${-b} as 8-bit two's complement.`, expected: bin(256 - b), format: 'binary8', worked: `Invert the 8-bit representation of ${b} and add 1: ${bin(256 - b)}.` };
    case 'addition': { const x = a + 135, total = x + b; return { question: `Add ${bin(x)} and ${bin(b)} as unsigned 8-bit values. Give the stored 8 bits and whether overflow occurred.`, expected: bin(total % 256), format: 'overflow', overflow: total > 255, worked: `${x} + ${b} = ${total}; stored: ${bin(total % 256)}; overflow: ${total > 255 ? 'yes' : 'no'}.` }; }
    case 'shift': { const count = digit(random, 1, 3), value = (a << count) & 255; return { question: `Logically shift ${bin(a)} left by ${count} places in an 8-bit register.`, expected: bin(value), format: 'binary8', worked: `Discard bits beyond the left edge and fill with zeros: ${bin(value)}.` }; }
    case 'image': { const w = b * 10, h = 100, depth = 8, bytes = w * h * depth / 8; return { question: `A bitmap is ${w} × ${h} pixels at ${depth} bits per pixel. Give its uncompressed size in bytes, ignoring metadata.`, expected: String(bytes), format: 'bytes', worked: `${w} × ${h} × ${depth} ÷ 8 = ${bytes} bytes.` }; }
    case 'sound': { const seconds = b, rate = 8000, depth = 8, bytes = seconds * rate * depth / 8; return { question: `A mono recording lasts ${seconds} seconds at ${rate} Hz and ${depth} bits per sample. Give its uncompressed size in bytes, ignoring headers.`, expected: String(bytes), format: 'bytes', worked: `${seconds} × ${rate} × ${depth} ÷ 8 = ${bytes} bytes.` }; }
    case 'storage': return { question: `Convert ${b} KiB to bytes. Use 1 KiB = 1024 bytes.`, expected: String(b * 1024), format: 'bytes', worked: `${b} × 1024 = ${b * 1024} bytes.` };
    case 'parity': { const bits = a.toString(2).padStart(7, '0'); const parity = [...bits].filter((v) => v === '1').length % 2; return { question: `Add a leading even parity bit to ${bits}. Give the full 8-bit byte.`, expected: `${parity}${bits}`, format: 'binary8', worked: `The parity bit is ${parity}, giving ${parity}${bits}.` }; }
    case 'checksum': { const total = a + b + 200; return { question: `A checksum is the sum of bytes modulo 256. Calculate it for ${a}, ${b} and 200.`, expected: String(total % 256), format: 'integer', worked: `${total} modulo 256 = ${total % 256}.` }; }
    case 'check-digit': { const value = String(a) + String(b), sum = [...value].reduce((t, n) => t + Number(n), 0); return { question: `Using the rule sum of digits modulo 10, calculate the check digit for ${value}.`, expected: String(sum % 10), format: 'integer', worked: `Digit sum ${sum}; ${sum} modulo 10 = ${sum % 10}.` }; }
    case 'rle': return { question: `Decode RLE pairs (${b}, A), (2, B). Enter the decoded letters.`, expected: 'A'.repeat(b) + 'BB', format: 'letters', worked: `${b} copies of A followed by two copies of B.` };
    default: throw new Error('Unknown exercise.');
  }
}
export function checkCalculation(exercise, answer, overflow, extra) {
  const raw = String(answer).trim();
  if (!raw) return { valid: false, correct: false, message: 'Enter an answer first.' };
  let value;
  if (exercise.format === 'multi') {
    value = raw.replace(/\s/g, '');
    if (!/^[01]{8}$/.test(value) || !/^\d+$/.test(String(extra || '').trim())) return { valid:false, correct:false, message:'Enter eight binary digits and a denary number.' };
    const correct = value === exercise.expected && String(Number(extra)) === exercise.denary;
    return { valid:true, correct, message:correct ? 'Correct.' : 'Not quite. Review the worked solution and try again.' };
  }
  if (exercise.format === 'location') {
    value = raw.toLowerCase().replace(/\s/g, '').replace(/^r(\d+)c(\d+)$/, 'row$1column$2');
    if (!/^row\d+column\d+$/.test(value) || !['yes','no'].includes(overflow)) return { valid:false, correct:false, message:'Enter row and column (for example row 2 column 4), and select whether to flip the bit.' };
    const correct = value === exercise.expected && overflow === 'yes';
    return { valid:true, correct, message:correct ? 'Correct.' : 'Not quite. Review the worked solution and try again.' };
  }
  if (exercise.format === 'rle') {
    value = raw.replace(/\s/g,'').toUpperCase();
    if (!/^(?:\(\d+,[A-Z]\),?)+$/.test(value)) return {valid:false,correct:false,message:'Enter count–letter pairs, for example (4,A), (3,B).'};
    const correct = value === exercise.expected;
    return {valid:true,correct,message:correct?'Correct.':'Not quite. Review the worked solution and try again.'};
  }
  if (exercise.format === 'binary8' || exercise.format === 'overflow') {
    value = raw.replace(/\s/g, '');
    if (!/^[01]{8}$/.test(value)) return { valid: false, correct: false, message: 'Enter exactly eight binary digits.' };
    if (exercise.format === 'overflow' && !['yes', 'no'].includes(overflow)) return { valid: false, correct: false, message: 'Select whether overflow occurred.' };
  } else if (exercise.format === 'hex') {
    value = raw.replace(/^0x/i, '').toUpperCase();
    if (!/^[0-9A-F]+$/.test(value)) return { valid: false, correct: false, message: 'Enter a hexadecimal number.' };
    value = value.replace(/^0+(?=.)/, '');
  } else if (exercise.format === 'letters') {
    value = raw.replace(/\s/g, '').toUpperCase();
    if (!/^[A-Z]+$/.test(value)) return { valid: false, correct: false, message: 'Enter the decoded letters.' };
  } else {
    const match = raw.match(/^([+-]?(?:\d+|\d{1,3}(?:,\d{3})+))(?:\s*([a-zA-Z]+))?$/);
    const unit = match?.[2];
    const validUnit = !unit || (exercise.format === 'bytes' && (unit === 'B' || /^bytes?$/i.test(unit))) || (exercise.format === 'kib' && unit === 'KiB');
    if (!match || !validUnit) return { valid: false, correct: false, message: exercise.format === 'bytes' ? 'Enter a whole number of bytes.' : exercise.format === 'kib' ? 'Enter a whole number of KiB.' : 'Enter a whole number without a unit.' };
    value = String(Number(match[1].replace(/,/g, '')));
  }
  const correct = value === exercise.expected && (exercise.format !== 'overflow' || (overflow === 'yes') === exercise.overflow);
  return { valid: true, correct, message: correct ? 'Correct.' : 'Not quite. Review the worked solution and try another question.' };
}
export const calculationKinds = [ ['denary-binary','Denary to binary'], ['binary-denary','Binary to denary'], ['hexadecimal','Hexadecimal'], ['twos-complement',"Two’s complement"], ['addition','Addition and overflow'], ['shift','Logical shifts'], ['image','Image size'], ['sound','Sound size'], ['storage','Storage conversions'], ['parity','Parity'], ['checksum','Checksum'], ['check-digit','Check digit'], ['rle','Run-length encoding'] ];
// Compute answers from question operands, not from the supplied answer text.
export function importedCalculation(card) {
 const q = card.front.replace(/[’‘]/g, "'"); let m;
 if ((m=q.match(/^Convert denary (\d+) into 8-bit unsigned binary\.$/))) return {expected:bin(Number(m[1])),format:'binary8'};
 if ((m=q.match(/^Convert binary ([01]{8}) to denary\.$/))) return {expected:String(parseInt(m[1],2)),format:'integer'};
 if ((m=q.match(/^Convert binary ([01]{8}) into hexadecimal\.$/))) return {expected:parseInt(m[1],2).toString(16).toUpperCase(),format:'hex'};
 if ((m=q.match(/^Convert denary (\d+) to hexadecimal using repeated division\.$/))) return {expected:Number(m[1]).toString(16).toUpperCase(),format:'hex'};
 if ((m=q.match(/^Encode -(\d+) in 8-bit two's complement\.$/))) return {expected:bin(256-Number(m[1])),format:'binary8'};
 if ((m=q.match(/^Decode signed 8-bit two's complement ([01]{8})\.$/))) {const n=parseInt(m[1],2);return {expected:String(n>=128?n-256:n),format:'integer'};}
 if ((m=q.match(/^Add unsigned 8-bit ([01]{8}) and ([01]{8})\. State if overflow occurs\.$/))) {const n=parseInt(m[1],2)+parseInt(m[2],2);return {expected:bin(n%256),format:'overflow',overflow:n>255};}
 if ((m=q.match(/^Perform a (\d+)-place logical (left|right) shift on 8-bit ([01]{8})\.$/))) {const n=parseInt(m[3],2), amount=Number(m[1]);return {expected:bin(m[2]==='left'?(n<<amount)&255:n>>amount),format:'binary8'};}
 if ((m=q.match(/^Convert hexadecimal (\w+) to 8-bit binary and denary/))) { const n=parseInt(m[1],16);return {expected:bin(n),denary:String(n),format:'multi'}; }
 if ((m=q.match(/bitmap size: ([\d,]+) × ([\d,]+) pixels, (\d+)-bit/))) return {expected:String(Number(m[1].replace(/,/g,''))*Number(m[2].replace(/,/g,''))*Number(m[3])/8),format:'bytes',hint:'Give the final answer in bytes.'};
 if ((m=q.match(/PCM size for (\d+)s, ([\d,]+) Hz, (\d+) bits, (\d+) channel/))) return {expected:String(Number(m[1])*Number(m[2].replace(/,/g,''))*Number(m[3])*Number(m[4])/8),format:'bytes',hint:'Give the final answer in bytes.'};
 if ((m=q.match(/^Convert ([\d.]+) MiB to bytes/))) return {expected:String(Number(m[1])*1024*1024),format:'bytes'};
 if ((m=q.match(/^Convert ([\d.]+) MB to bytes/))) return {expected:String(Number(m[1])*1000000),format:'bytes'};
 if ((m=q.match(/^A file contains ([\d,]+) bytes/))) return {expected:String(Number(m[1].replace(/,/g,''))/1024),format:'kib'};
 if ((m=q.match(/^How many (?:colours|quantisation levels).*?(\d+)-bit/))) return {expected:String(2**Number(m[1])),format:'integer'};
 if ((m=q.match(/^Encode ([A-Z]+) with RLE/))) return {expected:m[1].match(/(.)\1*/g).map((run)=>`(${run.length},${run[0]})`).join(','),format:'rle'};
 if ((m=q.match(/^Decode RLE (.+)\./))) return {expected:[...m[1].matchAll(/\((\d+),([A-Z])\)/g)].map((pair)=>pair[2].repeat(Number(pair[1]))).join(''),format:'letters'};
 if ((m=q.match(/^Add a leading bit to ([01]{7}) for even parity/))) return {expected:String([...m[1]].filter((bit)=>bit==='1').length%2)+m[1],format:'binary8'};
 if (/^Even parity block/.test(q)) return {expected:'row2column4',format:'location'};
 if ((m=q.match(/^Check digit rule: sum digits modulo 10\. Find the check digit for (\d+)/))) return {expected:String([...m[1]].reduce((sum,d)=>sum+Number(d),0)%10),format:'integer'};
 if ((m=q.match(/^A simple checksum is byte sum modulo 256\. Find it for bytes ([\d, ]+)\./))) return {expected:String(m[1].split(',').reduce((sum,v)=>sum+Number(v.trim()),0)%256),format:'integer'};
 return null;
}
