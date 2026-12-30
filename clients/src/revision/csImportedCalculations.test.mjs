import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { importedCalculation, checkCalculation } from './csCalculations.mjs';
const numberCard = (c) => /^(?:Convert denary \d+ into 8-bit|Convert binary|Convert denary \d+ to hexadecimal|Encode -\d+|Decode signed 8-bit|Add unsigned 8-bit|Perform a \d+-place)/.test(c.front);
test('independently computed imported number-system answers agree with supplied worked solutions', async () => {
 const pack=JSON.parse(await readFile(new URL('./csRevisionPack.json',import.meta.url),'utf8'));
 const cards=pack.cards.filter((card)=>card.type==='calculation' && numberCard(card)); let checked=0;
 for (const card of cards) {
  const computed=importedCalculation(card); if (!computed) continue;
  checked++;
  assert.ok(card.back.includes(computed.expected), `${card.front}: ${computed.expected}`);
  if (computed.format === 'overflow') assert.match(card.back.toLowerCase(), new RegExp(`overflow: ${computed.overflow ? 'yes' : 'no'}`));
  assert.ok(checkCalculation(computed,computed.expected,computed.overflow?'yes':'no').correct);
 }
 assert.equal(checked,31);
});

test('independently recomputes the remaining 24 supplied calculation answers', async () => {
 const pack=JSON.parse(await readFile(new URL('./csRevisionPack.json',import.meta.url),'utf8'));
 const cards=pack.cards.filter((card)=>card.type==='calculation' && !numberCard(card)); let count=0;
 for (const c of cards) {
  const q=c.front; let m; let expected=[];
  if ((m=q.match(/^Convert hexadecimal (\w+) to 8-bit binary and denary/))) { const n=parseInt(m[1],16); const bits=n.toString(2).padStart(8,'0'); expected=[bits.slice(0,4)+' '+bits.slice(4),String(n)]; }
  else if ((m=q.match(/bitmap size: ([\d,]+) × ([\d,]+) pixels, (\d+)-bit/))) { const bits=Number(m[1].replace(/,/g,''))*Number(m[2].replace(/,/g,''))*Number(m[3]); expected=[bits.toLocaleString('en-US'),(bits/8).toLocaleString('en-US')]; }
  else if ((m=q.match(/PCM size for (\d+)s, ([\d,]+) Hz, (\d+) bits, (\d+) channel/))) {const bits=Number(m[1])*Number(m[2].replace(/,/g,''))*Number(m[3])*Number(m[4]);expected=[bits.toLocaleString('en-US'),(bits/8).toLocaleString('en-US')];}
  else if ((m=q.match(/^Convert ([\d.]+) MiB to bytes/))) expected=[(Number(m[1])*1024*1024).toLocaleString('en-US')];
  else if ((m=q.match(/^Convert ([\d.]+) MB to bytes/))) expected=[(Number(m[1])*1000000).toLocaleString('en-US')];
  else if ((m=q.match(/^A file contains ([\d,]+) bytes/))) expected=[String(Number(m[1].replace(/,/g,''))/1024)];
  else if ((m=q.match(/^How many (?:colours|quantisation levels).*?(\d+)-bit/))) expected=[String(2**Number(m[1]))];
  else if ((m=q.match(/^Encode ([A-Z]+) with RLE/))) {const runs=m[1].match(/(.)\1*/g);expected=runs.map((run)=>`(${run.length},${run[0]})`);}
  else if ((m=q.match(/^Decode RLE (.+)\./))) {const pairs=[...m[1].matchAll(/\((\d+),([A-Z])\)/g)];expected=[pairs.map((x)=>x[2].repeat(Number(x[1]))).join('')];}
  else if ((m=q.match(/^Add a leading bit to ([01]{7}) for even parity/))) {const ones=[...m[1]].filter((b)=>b==='1').length;expected=[String(ones%2)+m[1]];}
  else if (/^Even parity block/.test(q)) expected=['row 2, column 4','Flip that bit'];
  else if ((m=q.match(/^Check digit rule: sum digits modulo 10\. Find the check digit for (\d+)/))) expected=[String([...m[1]].reduce((sum,d)=>sum+Number(d),0)%10)];
  else if ((m=q.match(/^A simple checksum is byte sum modulo 256\. Find it for bytes ([\d, ]+)\./))) expected=[String(m[1].split(',').reduce((sum,v)=>sum+Number(v.trim()),0)%256)];
  else assert.fail(`Unrecognised calculation: ${q}`);
  for (const value of expected) assert.ok(c.back.includes(value), `${q} expected ${value}`);
  const exercise=importedCalculation(c);
  assert.ok(exercise, `No automatic checker for ${q}`);
  assert.equal(checkCalculation(exercise,exercise.expected,exercise.format==='location'?'yes':'',exercise.denary).correct,true,q);
  count++;
 }
 assert.equal(count,24);
});
