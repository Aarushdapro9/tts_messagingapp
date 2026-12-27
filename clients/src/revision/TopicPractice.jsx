import { useState } from 'react';

export default function TopicPractice({ title, topics }) {
  const [topicId, setTopicId] = useState(topics[0].id);
  const [answers, setAnswers] = useState({});
  const topic = topics.find((item) => item.id === topicId) || topics[0];
  return <section className="revision-tool">
    <h3>{title}</h3>
    <p>Original revision practice, not an official paper. Answers in this section are not yet saved.</p>
    <label>Topic <select value={topicId} onChange={(event) => setTopicId(event.target.value)}>{topics.map((item) => <option key={item.id} value={item.id}>{item.paper ? `Paper ${item.paper}: ` : ''}{item.name}</option>)}</select></label>
    <ul>{topic.notes.map((note) => <li key={note}>{note}</li>)}</ul>
    <div className="revision-questions">{topic.questions.map((question) => <article key={question.id}>
      <fieldset><legend>{question.prompt}</legend>{question.options.map((option, index) => <label key={option}><input type="radio" name={question.id} checked={answers[question.id] === index} onChange={() => setAnswers((current) => ({ ...current, [question.id]: index }))} />{option}</label>)}</fieldset>
      {answers[question.id] !== undefined && <p role="status">{answers[question.id] === question.answer ? 'Correct.' : 'Not quite.'} {question.explanation}</p>}
    </article>)}</div>
    <h4>Written practice</h4><p>{topic.written.prompt}</p><details><summary>Suggested points</summary><ul>{topic.written.points.map((point) => <li key={point}>{point}</li>)}</ul></details>
  </section>;
}
