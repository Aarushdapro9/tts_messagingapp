import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
test('all imported cards have an audit record and verified entries cite a requirement',async()=>{
 const pack=JSON.parse(await readFile(new URL('../../clients/src/revision/csRevisionPack.json',import.meta.url),'utf8'));
 const audit=JSON.parse(await readFile(new URL('../../docs/cs-card-audit.json',import.meta.url),'utf8'));
 assert.equal(audit.records.length,365);
 assert.deepEqual(new Set(audit.records.map((r)=>r.cardId)),new Set(pack.cards.map((c)=>c.id)));
 for(const entry of audit.records){assert.ok(['pending','verified','needs_correction'].includes(entry.verificationStatus));assert.ok(entry.reviewerJustification);if(entry.verificationStatus==='verified'){assert.ok(entry.syllabusRequirements.length);assert.notEqual(entry.accuracyStatus,'unreviewed');}}
});
