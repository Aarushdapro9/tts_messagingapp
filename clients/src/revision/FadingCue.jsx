import { useState } from 'react';

// Cues are opt-in. Stronger independent recall reduces the amount revealed.
export default function FadingCue({ topic, answer, level = 0, onUse }) {
  const [step, setStep] = useState(0);
  const word = String(answer || '').match(/[\p{L}\p{N}]{4,}/u)?.[0] || '';
  const prefixLength = level >= 2 ? 1 : level === 1 ? 2 : 3;
  const prefix = word.slice(0, Math.min(prefixLength, Math.max(1, word.length - 1)));
  const reveal = () => { setStep((current) => Math.min(2, current + 1)); onUse?.(); };
  return <div className="fading-cue">
    <button type="button" className="study-secondary" onClick={reveal} disabled={step >= 2}>{step === 0 ? 'Show a cue' : step === 1 ? 'Show a little more' : 'Cues shown'}</button>
    {step > 0 && <p role="status">Think about: {topic || 'the key concept'}.</p>}
    {step > 1 && <p>A key word begins with: <strong>{prefix || '…'}…</strong></p>}
  </div>;
}

export function GuidedRecall({ topic, points }) {
  const [level, setLevel] = useState(0);
  const [used, setUsed] = useState(false);
  const [round, setRound] = useState(0);
  return <>
    <FadingCue key={round} topic={topic} answer={points[0]} level={level} onUse={() => setUsed(true)} />
    <details><summary>Suggested points for self-review</summary><ul>{points.map((point) => <li key={point}>{point}</li>)}</ul><button type="button" className="study-secondary" onClick={(event) => { event.currentTarget.closest('details').open = false; setLevel((current) => used ? 0 : current + 1); setUsed(false); setRound((current) => current + 1); }}>{used ? 'Practise again without a cue' : 'I recalled this independently'}</button></details>
    <small>Cue level lasts for this session only.</small>
  </>;
}
