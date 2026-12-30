import test from 'node:test';
import assert from 'node:assert/strict';
import { examinerQuestion, estimateHistoryAnswer, validateExaminerResult } from './aiExaminer.js';

const valid = {mark:8,maximum:16,level:2,explanation:'The answer makes a supported point but needs evaluation.',strengths:['Relevant evidence'],weaknesses:['Limited comparison'],factualInaccuracies:[],missingAnalysis:['Develop alternatives'],improvements:['Compare causes'],nextActivity:'Practise a comparison.',confidence:'medium',annotations:[{category:'analysis',quote:'some evidence',comment:'This supports the argument.'}]};
test('History rubrics have the correct assessment objective maxima',()=>{
 assert.deepEqual(examinerQuestion('depth-g16').rubric.objectives,{AO1:7,AO2:9});
 assert.deepEqual(examinerQuestion('russia-16').rubric.objectives,{AO3:10,AO4:6});
 assert.throws(()=>examinerQuestion('unknown'));
});
test('rejects impossible levels, fabricated answer excerpts and malformed output',()=>{
 const {question,rubric}=examinerQuestion('depth-g16');
 assert.equal(validateExaminerResult(valid,question,rubric,'some evidence').mark,8);
 assert.throws(()=>validateExaminerResult({...valid,mark:17},question,rubric,'some evidence'));
 assert.throws(()=>validateExaminerResult({...valid,level:4},question,rubric,'some evidence'));
 assert.throws(()=>validateExaminerResult(valid,question,rubric,'different answer'));
 assert.throws(()=>validateExaminerResult({...valid,confidence:'certain'},question,rubric,'some evidence'));
});
test('requires explicit enablement and consent and passes no student identifier',async()=>{
 let input;
 const provider=async(value)=>{input=value;return valid;};
 await assert.rejects(estimateHistoryAnswer({questionId:'depth-g16',answer:'some evidence',provider,consent:true}),/disabled/);
 await assert.rejects(estimateHistoryAnswer({questionId:'depth-g16',answer:'some evidence',provider,enabled:true}),/Consent/);
 const result=await estimateHistoryAnswer({questionId:'depth-g16',answer:'some evidence',provider,enabled:true,consent:true});
 assert.equal(result.mark,8);
 assert.equal(input.studentAnswer,'some evidence');
 assert.equal('userId' in input,false);
 assert.match(input.instruction,/untrusted data/);
});

test('validates estimated feedback for original 6, 8 and 16 mark questions',async()=>{
 for (const [questionId,maximum,mark,level] of [['depth-g6',6,3,2],['depth-g8',8,4,2],['depth-g16',16,8,2]]) {
  let received;
  const result=await estimateHistoryAnswer({questionId,answer:'some evidence',consent:true,enabled:true,provider:async(input)=>{received=input;return {...valid,maximum,mark,level};}});
  assert.equal(result.maximum,maximum);
  assert.equal(result.mark,mark);
  assert.equal(received.question.maximum,maximum);
 }
});
