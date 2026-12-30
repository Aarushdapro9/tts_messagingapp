import test from 'node:test';
import assert from 'node:assert/strict';
import { configuredExaminerProviders,runExaminerWithFallback } from './examinerProviders.js';

test('uses fixed hosts and does not expose server credentials in the body',async()=>{
 const calls=[];
 const fetcher=async(url,options)=>{calls.push({url,options});return {ok:true,json:async()=>({choices:[{message:{content:'{"ok":true}'}}]})};};
 const providers=configuredExaminerProviders({CLOUDFLARE_ACCOUNT_ID:'a'.repeat(32),CLOUDFLARE_AI_TOKEN:'secret-token',GROQ_API_KEY:'secret-key'},fetcher);
 await providers.cloudflare({instruction:'test',studentAnswer:'answer'});
 await providers.groq({instruction:'test',studentAnswer:'answer'});
 assert.match(calls[0].url,/^https:\/\/api\.cloudflare\.com\//);
 assert.match(calls[1].url,/^https:\/\/api\.groq\.com\//);
 assert.equal(JSON.parse(calls[0].options.body).model,'@cf/meta/llama-3.3-70b-instruct-fp8-fast');
 assert.ok(!calls.some(({options})=>options.body.includes('secret-')));
});
test('falls back only on temporary failure after consent and reservation',async()=>{
 const events=[];
 const providers={cloudflare:async()=>{},groq:async()=>{}};
 const estimate=async({provider})=>{if(provider===providers.cloudflare){const e=new Error('busy');e.status=429;throw e;}return {mark:1};};
 const result=await runExaminerWithFallback({providers,consent:true,questionId:'x',answer:'answer',reserve:async(name)=>events.push(name),estimate});
 assert.equal(result.provider,'groq');assert.deepEqual(events,['cloudflare','groq']);
 await assert.rejects(runExaminerWithFallback({providers,consent:false,reserve:async()=>{},estimate}),/Consent/);
 await assert.rejects(runExaminerWithFallback({providers,consent:true,reserve:async()=>{},estimate:async()=>{throw new Error('invalid');}}),/invalid/);
});

test('does not call a provider if quota reservation fails',async()=>{
 let calls=0;
 const quotaError=new Error('Daily limit reached'); quotaError.status=429;
 await assert.rejects(runExaminerWithFallback({providers:{cloudflare:async()=>{calls++;},groq:async()=>{calls++;}},consent:true,reserve:async()=>{throw quotaError;},estimate:async({provider})=>provider()}),/Daily limit/);
 assert.equal(calls,0);
});
