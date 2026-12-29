import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getCsExam, saveCsExam } from '../apis/study';
import pack from './csRevisionPack.json';
const questions = pack.cards.filter((card) => card.type === 'exam_practice' && card.marks >= 3 && card.marks <= 8);
const byId = Object.fromEntries(questions.map((question) => [question.id, question]));
export default function CSProcessExam() {
 const [topic,setTopic]=useState('all'), [state,setState]=useState(null), [session,setSession]=useState(null), [index,setIndex]=useState(0), [revealed,setRevealed]=useState(false), [now,setNow]=useState(Date.now()), [notice,setNotice]=useState('Loading saved practice…'), [dirty,setDirty]=useState(false), [busy,setBusy]=useState(false);
 const revision=useRef(0), queue=useRef(Promise.resolve()), blocked=useRef(false), saveTimer=useRef(null);
 const topics=useMemo(()=>[...new Set(questions.map((question)=>question.topic))].sort(),[]);
 const available=useMemo(()=>questions.filter((question)=>topic==='all'||question.topic===topic),[topic]);
 const card=session && byId[session.questionIds[index]];
 useEffect(()=>{let live=true;getCsExam().then((data)=>{if(live){revision.current=data.revision;setState(data);setSession(data.active);setNotice('');}}).catch(()=>{if(live)setNotice('Could not load saved practice. Reload to try again.');});return()=>{live=false;};},[]);
 useEffect(()=>{if(!session)return undefined;const timer=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(timer);},[session]);
 const persist=useCallback((snapshot)=>{
  queue.current=queue.current.then(async()=>{
   if(blocked.current) return false;
   try {const saved=await saveCsExam(snapshot,revision.current);revision.current=saved.revision;setState(saved);setNotice('Saved');return true;}
   catch(error){blocked.current=true;setNotice(error?.response?.status===409?'A newer session exists on another device. Reload to continue.':'Could not save. Reload after checking your connection.');return false;}
  });
  return queue.current;
 },[]);
 useEffect(()=>{if(!dirty||!session)return undefined;saveTimer.current=setTimeout(()=>{persist(session);setDirty(false);},800);return()=>clearTimeout(saveTimer.current);},[dirty,session,persist]);
 const edit=(change)=>{setSession((old)=>({...old,...change}));setDirty(true);setNotice('Unsaved changes');};
 const start=async()=>{if(!state||busy||!available.length)return;setBusy(true);const t=Date.now();const next={id:`cs-${t}-${Math.random().toString(36).slice(2,10)}`,status:'active',questionIds:available.map((q)=>q.id),startedAt:t,deadline:t+600000,answers:{},marks:{}};if(await persist(next)){setSession(next);setIndex(0);setRevealed(false);setNow(t);}setBusy(false);};
 const submit=async()=>{if(!session||busy)return;clearTimeout(saveTimer.current);setDirty(false);setBusy(true);const result=await persist({...session,status:'complete'});if(result){setSession(null);setIndex(0);setRevealed(false);}setBusy(false);};
 const left=session ? Math.max(0,Math.ceil((session.deadline-now)/1000)) : 0;
 const history=state?.history||[];
 const weakness={};for(const item of history){for(const id of item.questionIds){const q=byId[id];if(!q)continue;const points=item.marks?.[id]||[];weakness[q.topic]=(weakness[q.topic]||0)+Math.max(0,q.steps.length-points.filter(Boolean).length);}}
 return <section className="revision-tool cs-centre"><h3>Timed exam-style practice</h3><p>Original self-marked questions; suggested marking points are not official mark schemes. Drafts and the deadline save to your account.</p><p role="status">{notice}</p>
 {!session ? <><label>Topic<select value={topic} onChange={(e)=>setTopic(e.target.value)}><option value="all">All topics</option>{topics.map((item)=><option key={item}>{item}</option>)}</select></label><button type="button" onClick={start} disabled={!state||busy||!available.length||blocked.current}>Start 10-minute practice</button>{history.length>0&&<><h4>Previous practice</h4><ul>{history.map((item)=><li key={item.id}>{new Date(item.startedAt).toLocaleDateString()}: {Object.values(item.marks).flat().filter(Boolean).length} marking points selected across {item.questionIds.length} questions</li>)}</ul><h4>Topics to revisit</h4><ul>{Object.entries(weakness).sort((a,b)=>b[1]-a[1]).map(([name,count])=><li key={name}><button type="button" onClick={()=>setTopic(name)}>{name}: {count} unchecked points</button></li>)}</ul></>}</> : card && <>
 <p aria-live="polite">{left ? `${Math.floor(left/60)}:${String(left%60).padStart(2,'0')} remaining`:'Time is up. Review and submit your answers.'} · {index+1} / {session.questionIds.length}</p><div className="cs-centre-modes" aria-label="Question navigation">{session.questionIds.map((id,i)=><button type="button" key={id} aria-label={`Question ${i+1}`} aria-pressed={i===index} onClick={()=>{setIndex(i);setRevealed(false);}}>{i+1}</button>)}</div><h4>{card.front}</h4><p>{card.marks} marks</p><label>Your response<textarea disabled={left===0||revealed} value={session.answers[card.id]||''} onChange={(e)=>edit({answers:{...session.answers,[card.id]:e.target.value}})} /></label><button type="button" disabled={!(session.answers[card.id]||'').trim()&&left>0} onClick={()=>setRevealed(true)}>Reveal suggested answer</button>{revealed&&<><p className="cs-answer">{card.back}</p><p>Tick points you included. This is self-assessment, not automatic marking.</p>{(card.steps||[]).map((point,i)=><label key={i}><span><input type="checkbox" checked={!!session.marks[card.id]?.[i]} onChange={(e)=>{const values=[...(session.marks[card.id]||[])];while(values.length<=i)values.push(false);values[i]=e.target.checked;edit({marks:{...session.marks,[card.id]:values}});}} /> {point}</span></label>)}</>}
 <div className="cs-centre-modes"><button type="button" disabled={index===0} onClick={()=>{setIndex(index-1);setRevealed(false);}}>Previous</button><button type="button" disabled={index>=session.questionIds.length-1} onClick={()=>{setIndex(index+1);setRevealed(false);}}>Next</button><button type="button" disabled={busy||blocked.current} onClick={submit}>Submit practice</button></div></>}
 </section>;
}
