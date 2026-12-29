import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCalculation, checkCalculation, calculationKinds } from './csCalculations.mjs';
import { diagrams } from './csDiagrams.mjs';
test('all generated exercises accept their answer, reject a wrong answer, and validate input', () => {
 for (const [kind] of calculationKinds) for (let i=0;i<40;i++) {
  const exercise=makeCalculation(kind,()=>i/40);
  const overflow=exercise.overflow ? 'yes':'no';
  assert.equal(checkCalculation(exercise, exercise.expected, overflow).correct,true,kind);
  assert.equal(checkCalculation(exercise, '', overflow).valid,false,kind);
  const wrong = exercise.format === 'binary8' || exercise.format === 'overflow' ? (exercise.expected === '00000000' ? '00000001':'00000000') : exercise.format === 'hex' ? 'FFFF' : exercise.format === 'letters' ? 'Z' : '-999';
  assert.equal(checkCalculation(exercise, wrong, overflow).correct,false,kind);
 }
});
test('deterministic examples independently check arithmetic, units and overflow', () => {
 const random=()=>0;
 assert.equal(makeCalculation('twos-complement',random).expected,'11111111');
 assert.equal(makeCalculation('image',random).expected,'1000');
 assert.equal(makeCalculation('sound',random).expected,'8000');
 assert.equal(makeCalculation('storage',random).expected,'1024');
 assert.equal(makeCalculation('checksum',random).expected,'217');
 assert.equal(makeCalculation('check-digit',random).expected,'8');
 assert.equal(makeCalculation('parity',random).expected,'10010000');
 assert.equal(makeCalculation('rle',random).expected,'ABB');
 assert.equal(checkCalculation(makeCalculation('storage',random),'1,024 bytes').correct,true);
 assert.equal(checkCalculation(makeCalculation('storage',random),'1024 KiB').valid,false);
 assert.equal(checkCalculation(makeCalculation('storage',random),'1024 b').valid,false);
 assert.equal(checkCalculation(makeCalculation('addition',random),makeCalculation('addition',random).expected,'').valid,false);
 assert.equal(makeCalculation('addition',()=>0).overflow,false);
 assert.equal(makeCalculation('addition',()=>0.999).overflow,true);
});
test('diagram exercises have distinct options and one answer',()=>{
 assert.equal(diagrams.length,11);
 assert.equal(new Set(diagrams.map((d)=>d.id)).size,diagrams.length);
 for (const d of diagrams) { assert.equal(d.choices.filter((c)=>c===d.answer).length,1); assert.ok(d.explanation && d.prompt); }
});
