import { useEffect, useRef, useState } from 'react';
import { historyPracticeQuestions, historyPracticeSummary } from './historyPractice.mjs';
import './historyPractice.css';

const LENGTH_MS = 25 * 60 * 1000;
const newSession = (previous = 0) => { const now = Math.max(Date.now(), previous + 1); return { startedAt: now, updatedAt: now, index: 0, answers: {}, flags: {}, selfMarks: {}, submitted: false }; };

/** Optional onSave(session) and initialSession enable account-scoped persistence. */
export default function HistoryPractice({ initialSession = null, onSave, onDraftChange, savedAt = initialSession?.updatedAt || 0, externalSaveError = '' }) {
  const [session, setSession] = useState(initialSession);
  const [now, setNow] = useState(Date.now());
  const [confirming, setConfirming] = useState(false);
  const [saveError, setSaveError] = useState('');
  const latestSession = useRef(session);
  const lastDispatched = useRef(savedAt);
  latestSession.current = session;
  const questions = historyPracticeQuestions;
  const index = Math.max(0, Math.min(questions.length - 1, Number(session?.index) || 0));
  const question = questions[index];
  const startedAt = session?.startedAt;
  const submitted = session?.submitted;
  const remaining = session ? Math.max(0, Math.ceil((session.startedAt + LENGTH_MS - now) / 1000)) : 0;

  useEffect(() => {
    if (!startedAt || submitted) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [startedAt, submitted]);

  useEffect(() => {
    if (session && !session.submitted && remaining === 0) {
      setSession((current) => current && !current.submitted ? { ...current, updatedAt: Math.max(Date.now(), current.updatedAt + 1), submitted: true, expired: true } : current);
    }
  }, [session, remaining]);

  useEffect(() => {
    if (!session || !onSave || session.updatedAt <= lastDispatched.current) return undefined;
    let active = true;
    const timer = window.setTimeout(() => {
      lastDispatched.current = session.updatedAt;
      Promise.resolve().then(() => onSave(session)).then(() => {
        if (active) setSaveError('');
      }).catch((error) => {
        if (active) setSaveError(error.response?.data?.message || 'Could not save this session. Please try again.');
      });
    }, 700);
    return () => { active = false; window.clearTimeout(timer); };
  }, [session, onSave]);

  useEffect(() => () => {
    const latest = latestSession.current;
    if (latest && onDraftChange) onDraftChange(latest);
    if (onSave && latest && latest.updatedAt > lastDispatched.current) {
      onSave(latest).catch(() => {});
    }
  }, [onSave, onDraftChange]);

  const update = (change) => setSession((current) => ({ ...current, ...change, updatedAt: Math.max(Date.now(), current.updatedAt + 1) }));
  if (!session) return <section className="revision-tool"><h3>History timed practice</h3><p>24 original questions, including written responses. This is revision practice, not an official mock paper.</p><button className="study-primary" onClick={() => { setNow(Date.now()); setSession(newSession()); }}>Start 25-minute practice</button><p>{onSave ? 'Your session can be saved to your account.' : 'Keep this tab open: this session is not saved.'}</p></section>;

  const answer = session.answers?.[question.id];
  const summary = historyPracticeSummary(session.answers);
  return <section className="revision-tool history-practice" aria-label="History timed practice">
    <h3>History timed practice</h3>
    <p>{session.submitted ? (session.expired ? 'Time is up. Review your answers.' : 'Practice submitted. Review your answers.') : `Time remaining: ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`}</p>
    {(saveError || externalSaveError) && <p role="alert">{saveError || externalSaveError} {!/another device/i.test(saveError || externalSaveError) && <button onClick={() => { lastDispatched.current = 0; setSession((current) => ({ ...current })); }}>Retry save</button>}</p>}
    {session.submitted && <p role="status">Multiple choice: {summary.correct} correct out of {summary.total} ({summary.marked} answered). Written answers completed: {summary.written}. Written responses require self-assessment; this is not an official grade.</p>}
    <nav aria-label="Question navigation">{questions.map((item, position) => <button key={item.id} className="study-secondary" aria-label={`Question ${position + 1}${session.flags?.[item.id] ? ', flagged' : ''}`} aria-current={position === index ? 'step' : undefined} onClick={() => update({ index: position })}>{position + 1}{session.flags?.[item.id] ? ' ⚑' : ''}</button>)}</nav>
    <p>Question {index + 1} of {questions.length} · {question.topic}</p>
    <h4>{question.prompt}</h4>
    {question.format === 'mcq' ? <fieldset disabled={session.submitted}><legend>Choose one answer</legend>{question.options.map((option, optionIndex) => <label key={option}><input type="radio" name={`history-${question.id}`} checked={answer === optionIndex} onChange={() => update({ answers: { ...session.answers, [question.id]: optionIndex } })} /> {String.fromCharCode(65 + optionIndex)}. {option}</label>)}</fieldset> : <label>Written answer<textarea rows="6" maxLength={1500} value={answer || ''} readOnly={session.submitted} onChange={(event) => update({ answers: { ...session.answers, [question.id]: event.target.value } })} /></label>}
    {session.submitted && <div><h4>Indicative guidance</h4>{question.format === 'mcq' && <p>{answer === question.answer ? 'Correct.' : `Correct answer: ${String.fromCharCode(65 + question.answer)}. ${question.options[question.answer]}`}</p>}<ul>{question.guidance.map((point) => <li key={point}>{point}</li>)}</ul>{question.format === 'written' && <label>Self-assessment <select value={session.selfMarks?.[question.id] || ''} onChange={(event) => update({ selfMarks: { ...session.selfMarks, [question.id]: event.target.value } })}><option value="">Not assessed</option><option value="secure">Secure</option><option value="partial">Partly correct</option><option value="review">Needs review</option></select></label>}</div>}
    <div className="study-actions"><button className="study-secondary" disabled={index === 0} onClick={() => update({ index: index - 1 })}>Previous</button><button className="study-secondary" onClick={() => update({ flags: { ...session.flags, [question.id]: !session.flags?.[question.id] } })}>{session.flags?.[question.id] ? 'Remove flag' : 'Flag for review'}</button><button className="study-secondary" disabled={index === questions.length - 1} onClick={() => update({ index: index + 1 })}>Next</button>{!session.submitted && <button className="study-primary" onClick={() => setConfirming(true)}>Submit practice</button>}</div>
    {confirming && !session.submitted && <div role="alert"><p>Submit and review your answers? You cannot edit them afterwards.</p><button className="study-primary" onClick={() => { update({ submitted: true }); setConfirming(false); }}>Confirm submission</button> <button className="study-secondary" onClick={() => setConfirming(false)}>Keep practising</button></div>}
    {session.submitted && <button className="study-secondary" onClick={() => { setNow(Date.now()); setSession(newSession(session.updatedAt)); }}>Start a new practice</button>}
  </section>;
}
