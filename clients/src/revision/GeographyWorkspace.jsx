import React, { useState } from 'react';
import { GuidedRecall } from './FadingCue';
import { GEOGRAPHY_TOPICS, geographyTopic, markGeographyAnswer } from './GeographyContent.mjs';

function Question({ question, saved, onChange }) {
  const selected = saved?.selected ?? null;
  const submitted = Boolean(saved?.submitted);
  const correct = submitted ? markGeographyAnswer(question, selected) : null;
  return (
    <section className="revision-tool">
      <fieldset>
        <legend>{question.prompt}</legend>
        {question.options.map((option, index) => (
          <label key={option} style={{ display: 'block' }}>
            <input type="radio" name={question.id} checked={selected === index} onChange={() => onChange({ selected: index, submitted: false })} />{' '}
            {option}
          </label>
        ))}
      </fieldset>
      <button type="button" className="study-secondary" disabled={selected === null} onClick={() => onChange({ selected, submitted: true })}>Check answer</button>
      {submitted && <p role="status"><strong>{correct ? 'Correct.' : 'Not quite.'}</strong> {question.explanation}</p>}
    </section>
  );
}

export default function GeographyWorkspace() {
  const [topicId, setTopicId] = useState(GEOGRAPHY_TOPICS[0].id);
  const [answers, setAnswers] = useState({});
  const topic = geographyTopic(topicId);
  return (
    <div>
      <h3>Geography revision</h3>
      <p>Original practice organised by the broad AW4 mock topic headings. Check your teacher’s guidance for detailed coverage and case studies.</p>
      <label>Topic
        <select value={topicId} onChange={(event) => setTopicId(event.target.value)}>
          {GEOGRAPHY_TOPICS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <section className="revision-tool">
        <h4>{topic.name}</h4>
        <details><summary>Topic notes</summary><ul>{topic.notes.map((note) => <li key={note}>{note}</li>)}</ul></details>
      </section>
      <h4>Check your understanding</h4>
      {topic.questions.map((question) => <Question key={question.id} question={question} saved={answers[question.id]} onChange={(value) => setAnswers((current) => ({ ...current, [question.id]: value }))} />)}
      <section className="revision-tool">
        <h4>Written practice</h4>
        <p>{topic.written.prompt}</p>
        <GuidedRecall key={topic.id} topic={topic.name} points={topic.written.points} />
      </section>
      <p>Answers in this practice view last until you leave it; they do not currently update your saved progress.</p>
    </div>
  );
}
