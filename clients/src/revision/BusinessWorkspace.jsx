import React, { useState } from 'react';
import { GuidedRecall } from './FadingCue';
import { BUSINESS_TOPICS, BUSINESS_CALCULATIONS, businessTopic, markBusinessAnswer, markBusinessCalculation } from './BusinessContent.mjs';

function BusinessQuestion({ question, saved, onChange }) {
  const selected = saved?.selected ?? null;
  const submitted = Boolean(saved?.submitted);
  return (
    <section className="revision-tool">
      <fieldset>
        <legend>{question.prompt}</legend>
        {question.options.map((option, index) => (
          <label key={option} style={{ display: 'block' }}>
            <input type="radio" name={question.id} checked={selected === index} onChange={() => onChange({ selected: index, submitted: false })} />{' '}{option}
          </label>
        ))}
      </fieldset>
      <button type="button" className="study-secondary" disabled={selected === null} onClick={() => onChange({ selected, submitted: true })}>Check answer</button>
      {submitted && <p role="status"><strong>{markBusinessAnswer(question, selected) ? 'Correct.' : 'Not quite.'}</strong> {question.explanation}</p>}
    </section>
  );
}

function Calculation({ question }) {
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const submit = (event) => {
    event.preventDefault();
    const result = markBusinessCalculation(question, answer);
    setFeedback(result === null ? 'Enter a number without a currency symbol or commas.' : result ? 'Correct.' : 'Not quite. Try again or review the solution.');
  };
  return (
    <section className="revision-tool">
      <p>{question.prompt}</p>
      <form onSubmit={submit}>
        <label>Your answer <input type="text" inputMode="decimal" value={answer} onChange={(event) => { setAnswer(event.target.value); setFeedback(''); }} /></label>
        <button type="submit" className="study-secondary">Check answer</button>
      </form>
      {feedback && <p role="status">{feedback}</p>}
      <details><summary>Worked solution</summary><p>{question.solution}</p></details>
    </section>
  );
}

export default function BusinessWorkspace() {
  const [topicId, setTopicId] = useState(BUSINESS_TOPICS[0].id);
  const [answers, setAnswers] = useState({});
  const topic = businessTopic(topicId);
  return (
    <div>
      <h3>Business revision</h3>
      <p>Original practice organised around the broad AW4 Business topics. Check your teacher’s guidance for detailed coverage.</p>
      <label>Topic
        <select value={topicId} onChange={(event) => setTopicId(event.target.value)}>
          {BUSINESS_TOPICS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <section className="revision-tool"><h4>{topic.name}</h4><details><summary>Topic notes</summary><ul>{topic.notes.map((note) => <li key={note}>{note}</li>)}</ul></details></section>
      <h4>Check your understanding</h4>
      {topic.questions.map((question) => <BusinessQuestion key={question.id} question={question} saved={answers[question.id]} onChange={(value) => setAnswers((current) => ({ ...current, [question.id]: value }))} />)}
      <section className="revision-tool"><h4>Written practice</h4><p>{topic.written.prompt}</p><GuidedRecall key={topic.id} topic={topic.name} points={topic.written.points} /></section>
      <h4>Finance calculations</h4>
      <p>These figures are hypothetical practice examples.</p>
      {BUSINESS_CALCULATIONS.map((question) => <Calculation key={question.id} question={question} />)}
      <p>Answers in this practice view last until you leave it; they do not currently update your saved progress.</p>
    </div>
  );
}
