import { useState } from 'react';
import FadingCue from './FadingCue';
import {
  ENGLISH_LANGUAGE_PASSAGES,
  ENGLISH_LANGUAGE_READING_ACTIVITIES,
  ENGLISH_LANGUAGE_WRITTEN_ACTIVITIES,
  ENGLISH_LANGUAGE_WRITING_PROMPTS,
  ENGLISH_LANGUAGE_GUIDANCE,
} from './EnglishLanguageContent.mjs';

export default function EnglishLanguageWorkspace() {
  const [answers, setAnswers] = useState({});
  const [levels, setLevels] = useState({});
  const [usedCues, setUsedCues] = useState({});
  const [rounds, setRounds] = useState({});
  return <section className="revision-tool">
    <h3>English Language practice</h3>
    <p>{ENGLISH_LANGUAGE_GUIDANCE.note} {ENGLISH_LANGUAGE_GUIDANCE.structure}</p>
    {ENGLISH_LANGUAGE_PASSAGES.map((passage) => <details key={passage.id}>
      <summary>{passage.title} · {passage.form}</summary>
      {passage.text.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
    </details>)}
    <h4>Reading questions</h4>
    <div className="revision-questions">{ENGLISH_LANGUAGE_READING_ACTIVITIES.map((question) => <article key={question.id}>
      <fieldset><legend>{question.prompt}</legend>{question.options.map((option, index) => <label key={option}><input type="radio" name={question.id} checked={answers[question.id] === index} onChange={() => setAnswers((current) => ({ ...current, [question.id]: index }))} /> {option}</label>)}</fieldset>
      {answers[question.id] !== undefined && <p role="status">{answers[question.id] === question.answer ? 'Correct.' : 'Not quite.'} {question.explanation}</p>}
    </article>)}</div>
    <h4>Written analysis and writing prompts</h4>
    {[...ENGLISH_LANGUAGE_WRITTEN_ACTIVITIES, ...ENGLISH_LANGUAGE_WRITING_PROMPTS].map((activity) => <article key={activity.id}>
      <h5>{activity.title}</h5><p>{activity.prompt}</p>
      <FadingCue key={`${activity.id}-${rounds[activity.id] || 0}`} topic={activity.title} answer={activity.guidance[0]} level={levels[activity.id] || 0} onUse={() => setUsedCues((current) => ({ ...current, [activity.id]: true }))} />
      <details><summary>Points to consider</summary><ul>{activity.guidance.map((point) => <li key={point}>{point}</li>)}</ul><button type="button" className="study-secondary" onClick={(event) => { event.currentTarget.closest('details').open = false; setLevels((current) => ({ ...current, [activity.id]: usedCues[activity.id] ? 0 : (current[activity.id] || 0) + 1 })); setUsedCues((current) => ({ ...current, [activity.id]: false })); setRounds((current) => ({ ...current, [activity.id]: (current[activity.id] || 0) + 1 })); }}>{usedCues[activity.id] ? 'Practise again without a cue' : 'I recalled this independently'}</button></details>
    </article>)}
    <p>These answers are not currently saved. Use your own notes for longer writing.</p>
  </section>;
}
