import { useEffect, useMemo, useState } from 'react';
import { getCsRecall, rateCsPackCard } from '../apis/study';
import pack from './csRevisionPack.json';
import './csRevisionCentre.css';
import CSImportedCalculation from './CSImportedCalculation';

const labels = { process: 'Processes', knowledge: 'Knowledge', calculation: 'Calculations', exam_practice: 'Exam practice' };
const notes = Object.fromEntries(pack.processNotes.map((note) => [note.cardId, note]));
const randomOrder = (steps) => steps.map((_, i) => i).sort(() => Math.random() - 0.5);

export default function CSRevisionCentre() {
  const [section, setSection] = useState('process');
  const [paper, setPaper] = useState('all');
  const [topic, setTopic] = useState('all');
  const [priority, setPriority] = useState('all');
  const [status, setStatus] = useState('all');
  const [progress, setProgress] = useState({});
  const [error, setError] = useState('');
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState('learn');
  const [revealed, setRevealed] = useState(false);
  const [order, setOrder] = useState([]);
  const [checked, setChecked] = useState(false);
  const [answer, setAnswer] = useState('');
  const [saving, setSaving] = useState(false);
  const [drag, setDrag] = useState(null);
  useEffect(() => { let live = true; getCsRecall().then((data) => { if (live) setProgress(data.cards || {}); }).catch(() => { if (live) setError('Could not load your saved progress. Check your connection and try again.'); }); return () => { live = false; }; }, []);
  const topics = useMemo(() => [...new Set(pack.cards.filter((c) => c.type === section).map((c) => c.topic))].sort(), [section]);
  const filtered = useMemo(() => pack.cards.filter((c) => {
    const review = progress[c.id];
    return c.type === section && (paper === 'all' || String(c.paper) === paper) && (topic === 'all' || c.topic === topic) && (priority === 'all' || c.priority === priority)
      && (status === 'all' || (status === 'unseen' && !review) || (status === 'review' && review?.needsReview) || (status === 'due' && review?.dueAt && new Date(review.dueAt).getTime() <= Date.now()) || (status === 'mastered' && review?.level >= 4) || (status === 'targeted' && (!review || review.needsReview || (review.dueAt && new Date(review.dueAt).getTime() <= Date.now()))));
  }), [section, paper, topic, priority, status, progress]);
  const card = filtered[Math.min(index, Math.max(filtered.length - 1, 0))];
  const note = card && notes[card.id];
  const steps = note?.steps || card?.steps || [];
  useEffect(() => { setRevealed(false); setChecked(false); setAnswer(''); setOrder(randomOrder(card ? (notes[card.id]?.steps || card.steps || []) : [])); }, [card, mode]);
  const selectSection = (value) => { setSection(value); setTopic('all'); setIndex(0); setMode(value === 'process' ? 'learn' : 'recall'); };
  const changeFilter = (setter) => (event) => { setter(event.target.value); setIndex(0); };
  const save = async (rating) => { if (!card || saving) return false; setSaving(true); setError(''); try { const result = await rateCsPackCard(card.id, rating); setProgress((old) => ({ ...old, [card.id]: result.card })); return true; } catch (_) { setError('Could not save this review. Your answer has not been recorded; please try again.'); return false; } finally { setSaving(false); } };
  const move = (from, to) => { if (to < 0 || to >= order.length || from === to) return; setOrder((old) => { const next = [...old]; const [item] = next.splice(from, 1); next.splice(to, 0, item); return next; }); setChecked(false); };
  const studied = pack.cards.filter((c) => progress[c.id]).length;
  return <section className="revision-tool cs-centre" aria-label="Computer Science revision centre">
    <header><h3>Computer Science revision centre</h3><p>Original revision material for Cambridge IGCSE. Exam questions and marking points are practice material, not official mark schemes.</p><p>{studied} of {pack.cards.length} cards reviewed · {pack.cards.filter((c) => progress[c.id]?.needsReview).length} to revisit</p></header>
    {error && <p className="cs-centre-error" role="alert">{error}</p>}
    <div className="cs-centre-sections">{Object.entries(labels).map(([id, label]) => <button type="button" className={section === id ? 'selected' : ''} aria-pressed={section === id} key={id} onClick={() => selectSection(id)}><strong>{label}</strong><span>{pack.cards.filter((c) => c.type === id).length}</span></button>)}</div>
    <div className="cs-centre-filters">
      <label>Paper<select value={paper} onChange={changeFilter(setPaper)}><option value="all">All papers</option><option value="1">Paper 1</option><option value="2">Paper 2</option></select></label>
      <label>Topic<select value={topic} onChange={changeFilter(setTopic)}><option value="all">All topics</option>{topics.map((t) => <option key={t}>{t}</option>)}</select></label>
      <label>Priority<select value={priority} onChange={changeFilter(setPriority)}><option value="all">All priorities</option><option value="high">High</option><option value="medium">Medium</option></select></label>
      <label>Progress<select value={status} onChange={changeFilter(setStatus)}><option value="all">All cards</option><option value="targeted">Targeted: weak, due and new</option><option value="unseen">Not yet studied</option><option value="review">Needs review</option><option value="due">Due for revision</option><option value="mastered">Mastered</option></select></label>
    </div>
    {card ? <div className="cs-centre-exercise" key={card.id}>
      <div className="cs-centre-nav"><button type="button" disabled={index <= 0} onClick={() => setIndex((i) => i - 1)}>Previous</button><span>{Math.min(index + 1, filtered.length)} / {filtered.length} · {card.topic} · Paper {card.paper}</span><button type="button" disabled={index >= filtered.length - 1} onClick={() => setIndex((i) => i + 1)}>Next</button></div>
      <h4>{card.front}</h4>{card.marks && <p>{card.marks} marks · self-marked practice</p>}
      {section === 'calculation' && <CSImportedCalculation key={card.id} card={card} onReview={save} />}
      {section === 'process' && <div className="cs-centre-modes" aria-label="Process learning mode">{[['learn','Learn'],['recall','Active recall'],['order','Order steps'],['missing','Missing step']].map(([id, name]) => <button type="button" key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>{name}</button>)}</div>}
      {section === 'process' && mode === 'learn' && <><ol>{steps.map((step, i) => <li key={i}>{step}</li>)}</ol>{note?.commonMistake && <p><strong>Common mistake:</strong> {note.commonMistake}</p>}<small>Source references: {(card.sourceIds || []).join(', ') || 'not specified'}</small></>}
      {section === 'process' && mode === 'order' && <><p>Put the steps in order. Drag them or use the move buttons.</p><ol className="cs-order">{order.map((step, i) => <li key={step} draggable onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag !== null) move(drag, i); setDrag(null); }}><span>{steps[step]}</span><span><button type="button" aria-label={`Move step ${i + 1} up`} disabled={i === 0} onClick={() => move(i, i - 1)}>↑</button><button type="button" aria-label={`Move step ${i + 1} down`} disabled={i === order.length - 1} onClick={() => move(i, i + 1)}>↓</button></span>{checked && <small>{step === i ? 'Correct position' : `This step belongs at position ${step + 1}.`}</small>}</li>)}</ol><button type="button" onClick={() => setChecked(true)}>Check order</button>{checked && <><p>{order.every((step, i) => step === i) ? 'Correct sequence.' : 'Compare your order with the correct sequence:'}</p><ol>{steps.map((s, i) => <li key={i}>{s}</li>)}</ol></>}</>}
      {section === 'process' && mode === 'missing' && <><ol>{steps.map((step, i) => <li key={i}>{i === Math.floor(steps.length / 2) && !revealed ? 'Recall the missing step.' : step}</li>)}</ol><label>Your missing step<textarea value={answer} onChange={(e) => setAnswer(e.target.value)} /></label><button type="button" onClick={() => setRevealed(true)}>Reveal missing step</button>{revealed && <p>Compare your answer with the step above; equivalent wording is acceptable.</p>}</>}
      {(section !== 'process' || mode === 'recall') && <>{(section === 'calculation' || section === 'exam_practice') && <label>Your answer<textarea value={answer} onChange={(e) => setAnswer(e.target.value)} /></label>}<button type="button" onClick={() => setRevealed((v) => !v)}>{revealed ? 'Hide answer' : section === 'calculation' ? 'Show worked solution' : 'Reveal answer'}</button>{revealed && <><p className="cs-answer">{card.back}</p>{card.commonMistake && <p><strong>Common mistake:</strong> {card.commonMistake}</p>}{section === 'exam_practice' && <p>Compare your response with the suggested marking points and assess it yourself.</p>}</>}</>}
      {((mode === 'learn' && section === 'process') || revealed || (mode === 'order' && checked)) && <div className="cs-centre-rating"><p>How well did you recall this?</p>{['again','hard','good','easy'].map((rating) => <button type="button" key={rating} disabled={saving} onClick={() => save(rating)}>{rating[0].toUpperCase() + rating.slice(1)}</button>)}</div>}
    </div> : <p>No cards match these filters. Choose another topic or progress filter.</p>}
  </section>;
}
