import { useState } from 'react';
import FadingCue from './FadingCue';

export default function TopicPractice({ title, topics }) {
  const [topicId, setTopicId] = useState(topics[0].id);
  const [answers, setAnswers] = useState({});
  const [recallLevels, setRecallLevels] = useState({});
  const [cueUsed, setCueUsed] = useState(false);
  const [round, setRound] = useState(0);
  const topic = topics.find((item) => item.id === topicId) || topics[0];
  return <section className="revision-tool">
    <h3>{title}</h3>
    <p>Original revision practice, not an official paper. Answers in this section are not yet saved.</p>
    <label>Topic <select value={topicId} onChange={(event) => { setTopicId(event.target.value); setCueUsed(false); setRound((value) => value + 1); }}>{topics.map((item) => <option key={item.id} value={item.id}>{item.paper ? `Paper ${item.paper}: ` : ''}{item.name}</option>)}</select></label>
    <details><summary>Topic notes</summary><ul>{topic.notes.map((note) => <li key={note}>{note}</li>)}</ul></details>
    <div className="revision-questions">{topic.questions.map((question) => <article key={question.id}>
      <fieldset><legend>{question.prompt}</legend>{question.options.map((option, index) => <label key={option}><input type="radio" name={question.id} checked={answers[question.id] === index} onChange={() => setAnswers((current) => ({ ...current, [question.id]: index }))} />{option}</label>)}</fieldset>
      {answers[question.id] !== undefined && <p role="status">{answers[question.id] === question.answer ? 'Correct.' : 'Not quite.'} {question.explanation}</p>}
    </article>)}</div>
    <h4>Written practice</h4><p>{topic.written.prompt}</p>
    <FadingCue key={`${topic.id}-${round}`} topic={topic.name} answer={topic.written.points[0]} level={recallLevels[topic.id] || 0} onUse={() => setCueUsed(true)} />
    <details><summary>Suggested points</summary><ul>{topic.written.points.map((point) => <li key={point}>{point}</li>)}</ul><button type="button" className="study-secondary" onClick={(event) => { event.currentTarget.closest('details').open = false; setRecallLevels((current) => ({ ...current, [topic.id]: cueUsed ? 0 : (current[topic.id] || 0) + 1 })); setCueUsed(false); setRound((value) => value + 1); }}>{cueUsed ? 'Practise again without a cue' : 'I recalled this independently'}</button></details>
    <small>Cue level for written practice lasts for this session only.</small>
  </section>;
}
