import React, { useEffect, useRef, useState } from 'react';
import { historyTimeline } from './historyContent.mjs';
import { historyExtraTimeline } from './historyExtra.mjs';
import { historyExamPractice } from './historyExamPractice.mjs';
import './historyWorkshop.css';

const sources = [
  { id:'berlin', topic:'Cold War', title:'The Berlin Blockade', a:'A fictional resident recalls that food deliveries by air kept the city supplied during the blockade.', b:'A fictional government notice describes the airlift as evidence of Western determination.', question:'How do the two accounts differ in their emphasis, and how might their purpose affect their usefulness?', guidance:'Compare the resident’s personal experience with the notice’s political purpose. Neither account by itself establishes the full effects of the blockade.' },
  { id:'weimar', topic:'Germany', title:'Economic crisis and politics', a:'A fictional shopkeeper recalls falling sales and customers struggling to find work after 1929.', b:'A fictional party leaflet blames existing politicians for unemployment and asks voters to support its candidates.', question:'How do the two accounts differ, and what should a historian consider when using them to understand the crisis?', guidance:'The recollection provides an individual experience; the leaflet seeks political support. Consider the purpose and limits of both, and check wider evidence.' },
  { id:'russia', topic:'Russia', title:'Industrialisation', a:'A fictional factory worker reports that output targets increased and working days became demanding.', b:'A fictional official report praises increased output and presents targets as a national achievement.', question:'How do the accounts differ in their treatment of industrialisation, and what could explain the difference?', guidance:'Compare the worker’s experience with the official’s purpose and access to information. Investigate both output data and conditions before reaching a judgement.' }
];

export default function HistoryWorkshop({ initialDrafts = {}, onSave }) {
  const [topic,setTopic]=useState('Germany');
  const [selected,setSelected]=useState([]);
  const [drafts,setDrafts]=useState(initialDrafts);
  const [saveStatus,setSaveStatus]=useState('');
  const dirty=useRef(false);
  const currentDrafts=useRef(drafts);
  const currentSave=useRef(onSave);
  currentDrafts.current=drafts;
  currentSave.current=onSave;
  const draft=drafts[topic] || {};
  const updateDraft=(key,value)=>{dirty.current=true;setDrafts((current)=>({...current,[topic]:{...current[topic],[key]:value}}));};
  useEffect(()=>{
    if(!onSave || !dirty.current) return undefined;
    const timer=window.setTimeout(()=>{
      dirty.current=false;
      setSaveStatus('Saving…');
      Promise.resolve(onSave(drafts)).then(()=>setSaveStatus('Saved to your account.')).catch((error)=>setSaveStatus(error.response?.data?.message || 'Could not save. Your draft is still visible; edit it to retry.'));
    },900);
    return ()=>window.clearTimeout(timer);
  },[drafts,onSave]);
  useEffect(()=>()=>{if(dirty.current && currentSave.current) currentSave.current(currentDrafts.current).catch(()=>{});},[]);
  const timeline=[...historyTimeline,...historyExtraTimeline].filter((event)=>event.topic===topic).slice().sort((a,b)=>a.year-b.year);
  const challenge=timeline.filter((event,index,array)=>array.findIndex((candidate)=>candidate.year===event.year)===index).slice(0,4);
  const source=sources.find((item)=>item.topic===topic);
  const correct=selected.length===challenge.length && selected.every((id,index)=>id===challenge[index].id);
  const changeTopic=(value)=>{setTopic(value);setSelected([]);};
  return <section className="revision-tool history-workshop">
    <h3>History skills workshop</h3><p>Practise chronology, interpreting sources and planning an argument. {onSave ? 'Drafts save to your account.' : 'Drafts remain in this open page.'}</p>
    {saveStatus && <p role="status">{saveStatus}</p>}
    <label>Workshop topic <select value={topic} onChange={(event)=>changeTopic(event.target.value)}><option>Germany</option><option>Cold War</option><option>Russia</option></select></label>
    <section><h4>GCSE-style questions</h4><p>Original practice inspired by Edexcel International GCSE History 4HI1. Any extracts are simulated; guidance is not an official mark scheme. Use the essay planner below to save a response.</p>{historyExamPractice.filter(item=>item.topic===topic).map(item=><article className="study-card" key={item.id}><h5>{item.format} · {item.marks} marks</h5>{item.source && <blockquote style={{whiteSpace:'pre-line'}}>{item.source}</blockquote>}<p>{item.prompt}</p><details><summary>Show indicative guidance</summary><ul>{item.guidance.map(point=><li key={point}>{point}</li>)}</ul></details></article>)}</section>
    <section><h4>Chronology challenge</h4><p>Select the events from earliest to latest. Events use different years so there is one correct order.</p>
      <div className="history-workshop-events">{challenge.slice().reverse().map((event)=><button type="button" className="study-secondary" key={event.id} disabled={selected.includes(event.id)} onClick={()=>setSelected([...selected,event.id])}>{event.event}</button>)}</div>
      <ol aria-label="Selected event order">{selected.map((id)=><li key={id}>{challenge.find((item)=>item.id===id)?.event}</li>)}</ol>
      {selected.length===challenge.length && <p role="status">{correct?'Correct chronological order.':'Not quite. Reset and try again.'}</p>}
      <button type="button" className="study-secondary" onClick={()=>setSelected([])}>Reset order</button>
      <details><summary>Review timeline</summary><ol>{timeline.map((event)=><li key={event.id}><b>{event.year}: {event.event}</b> — {event.context} {event.consequence}</li>)}</ol></details>
    </section>
    <section><h4>Source comparison</h4><p>Both sources below are fictional practice material, not historical quotations.</p><blockquote><strong>Source A:</strong> {source.a}</blockquote><blockquote><strong>Source B:</strong> {source.b}</blockquote><p>{source.question}</p><label>Your comparison<textarea rows="5" maxLength={5000} value={draft.comparison || ''} onChange={(event)=>updateDraft('comparison',event.target.value)} /></label><details><summary>Show indicative guidance</summary><p>{source.guidance}</p></details></section>
    <section><h4>Essay planner</h4><p>Use a question from your course and build an argument; these prompts are guidance rather than an official mark scheme.</p>{[['thesis','Your judgement'],['argument','Main argument'],['evidence','Specific supporting evidence'],['counterargument','Alternative explanation or counterargument'],['judgement','Final judgement and why']].map(([key,label])=><label key={key}>{label}<textarea rows="2" maxLength={5000} value={draft[key] || ''} onChange={(event)=>updateDraft(key,event.target.value)}/></label>)}</section>
  </section>;
}
