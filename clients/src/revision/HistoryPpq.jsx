import React, { useEffect, useRef, useState } from 'react';
import { historyPpqCatalog } from './historyPpqCatalog.mjs';
import './historyPpq.css';

export default function HistoryPpq({initialDrafts={},onSave,attempts=[],onSubmit}) {
 const [topic,setTopic]=useState('All'),[marks,setMarks]=useState('All'),[year,setYear]=useState('All'),[type,setType]=useState('All'),[variant,setVariant]=useState('All'),[progress,setProgress]=useState('All'),[selected,setSelected]=useState(''),[drafts,setDrafts]=useState(initialDrafts),[status,setStatus]=useState('');
 const dirty=useRef(false),latest=useRef(drafts),saveRef=useRef(onSave);
 const submission=useRef(null);
 const [submitting,setSubmitting]=useState(false),[submitMessage,setSubmitMessage]=useState('');
 latest.current=drafts;saveRef.current=onSave;
 const matches=historyPpqCatalog.filter((entry)=>{const attempted=attempts.some((a)=>a.questionId===entry.id);return (topic==='All'||entry.topic===topic)&&(marks==='All'||entry.marks===Number(marks))&&(year==='All'||entry.year===Number(year))&&(type==='All'||entry.type===type)&&(variant==='All'||entry.variant===variant)&&(progress==='All'||(progress==='Unattempted'?!attempted:progress==='Attempted'?attempted:attempts.some((a)=>a.questionId===entry.id && Number.isInteger(a.mark) && a.mark<entry.marks)));});
 const item=historyPpqCatalog.find((entry)=>entry.id===selected);
 const draft=drafts[selected] || {};
 const update=(change)=>{submission.current=null;dirty.current=true;setDrafts((current)=>({...current,[selected]:{...current[selected],...change}}));};
 const submit=async()=>{
  if(!onSubmit||!draft.answer?.trim()||submitting)return;
  const mark=draft.mark ?? null;
  if(!submission.current || submission.current.questionId!==selected || submission.current.answer!==draft.answer || submission.current.mark!==mark) {
   const id=window.crypto?.randomUUID?.() || `attempt-${Date.now()}-${Math.random().toString(36).slice(2)}`;
   submission.current={id,questionId:selected,answer:draft.answer,mark};
  }
  setSubmitting(true);setSubmitMessage('');
  try{await onSubmit(submission.current);setSubmitMessage('Attempt saved.');submission.current=null;}catch(error){setSubmitMessage(error.response?.data?.message || 'Could not save this attempt. Retry while keeping your answer open.');}finally{setSubmitting(false);}
 };
 useEffect(()=>{if(!onSave||!dirty.current)return undefined;const timer=window.setTimeout(()=>{dirty.current=false;setStatus('Saving…');Promise.resolve(onSave(drafts)).then(()=>setStatus('Saved to your account.')).catch((error)=>setStatus(error.response?.data?.message || 'Save failed. Your answer is still visible; edit it to retry.'));},800);return()=>window.clearTimeout(timer);},[drafts,onSave]);
 useEffect(()=>()=>{if(dirty.current && saveRef.current)saveRef.current(latest.current).catch(()=>{});},[]);
 return <section className="revision-tool history-ppq" aria-label="History past paper questions">
  <h3>History past-paper questions</h3><p>Open the released Pearson paper for the question and any sources; the protected text is not reproduced here. Review with its matching mark scheme. AI marking is not available yet.</p>
  <div className="history-ppq-filters"><label>Topic<select value={topic} onChange={(e)=>{setTopic(e.target.value);setSelected('');}}><option>All</option><option>Germany</option><option>Cold War</option><option>Russia</option></select></label><label>Marks<select value={marks} onChange={(e)=>{setMarks(e.target.value);setSelected('');}}><option>All</option><option>6</option><option>8</option><option>16</option></select></label><label>Year<select value={year} onChange={(e)=>{setYear(e.target.value);setSelected('');}}><option>All</option><option>2024</option><option>2023</option></select></label><label>Question type<select value={type} onChange={(e)=>{setType(e.target.value);setSelected('');}}><option>All</option>{[...new Set(historyPpqCatalog.map((entry)=>entry.type))].map((v)=><option key={v}>{v}</option>)}</select></label><label>Variant<select value={variant} onChange={(e)=>{setVariant(e.target.value);setSelected('');}}><option>All</option><option>Standard</option><option>Regional</option></select></label><label>Progress<select value={progress} onChange={(e)=>{setProgress(e.target.value);setSelected('');}}><option>All</option><option>Unattempted</option><option>Attempted</option><option>Needs review</option></select></label></div>
  <p>{matches.length} references · released May/June papers</p>
  <p>{historyPpqCatalog.filter((entry)=>drafts[entry.id]?.answer?.trim()).length} started · {historyPpqCatalog.filter((entry)=>Number.isInteger(drafts[entry.id]?.mark)).length} self-marked</p>
  <div className="history-ppq-list">{matches.map((entry)=><button key={entry.id} type="button" className="study-secondary" aria-pressed={selected===entry.id} onClick={()=>setSelected(entry.id)}>{entry.year} {entry.variant} · {entry.topic} · {entry.reference} · {entry.marks} marks{drafts[entry.id]?.answer?' · Draft':''}</button>)}</div>
  {item && <article><h4>{item.topic} · {item.paperCode} · {item.reference}</h4><p>{item.year} {item.series} · {item.variant} · {item.marks} marks · {item.ao}</p><p><a href={item.paperUrl} target="_blank" rel="noopener noreferrer">Open official question and sources</a> · <a href={item.schemeUrl} target="_blank" rel="noopener noreferrer">Open matching mark scheme</a></p><label>Your answer<textarea rows="9" maxLength={5000} value={draft.answer || ''} onChange={(e)=>update({answer:e.target.value})} /></label><label>Self-assessed mark<select value={draft.mark ?? ''} onChange={(e)=>update({mark:e.target.value===''?null:Number(e.target.value)})}><option value="">Not marked</option>{Array.from({length:item.marks+1},(_,i)=><option key={i} value={i}>{i} / {item.marks}</option>)}</select></label><p>{onSave?'Answers save to your account.':'Answers remain on this page only.'} Marks are self-assessed, not official results.</p>{onSubmit && <button type="button" className="study-primary" disabled={!draft.answer?.trim() || submitting} onClick={submit}>{submitting?'Saving…':'Save attempt'}</button>}{submitMessage && <p role="status">{submitMessage}</p>}{attempts.filter((attempt)=>attempt.questionId===item.id).length>0 && <details><summary>Previous attempts</summary>{attempts.filter((attempt)=>attempt.questionId===item.id).slice().reverse().map((attempt)=><article key={attempt.id}><p>{new Date(attempt.createdAt).toLocaleString()}{Number.isInteger(attempt.mark)?` · Self-assessed ${attempt.mark} / ${item.marks}`:''}</p><p style={{whiteSpace:'pre-wrap'}}>{attempt.answer}</p></article>)}</details>}</article>}
  {status && <p role="status">{status}</p>}
 </section>;
}
