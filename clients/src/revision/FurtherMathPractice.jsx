import React, { useState } from 'react';
import { makeFurtherMathProblem, markFurtherMathAnswer } from './FurtherMathContent.mjs';

const TOPICS = [
  { id: 'algebra', name: 'Solving equations with brackets' },
  { id: 'function', name: 'Evaluating functions' },
  { id: 'gradient', name: 'Coordinate geometry: gradient' },
  { id: 'quadratic', name: 'Positive roots of quadratic equations' },
];

export default function FurtherMathPractice() {
  const [topic, setTopic] = useState(TOPICS[0].id);
  const [problem, setProblem] = useState(() => makeFurtherMathProblem(TOPICS[0].id));
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [showSolution, setShowSolution] = useState(false);
  const next = (kind = topic) => {
    setTopic(kind);
    setProblem(makeFurtherMathProblem(kind));
    setAnswer('');
    setFeedback('');
    setShowSolution(false);
  };
  const check = (event) => {
    event.preventDefault();
    const result = markFurtherMathAnswer(problem, answer);
    setFeedback(result === null ? 'Enter a number or a fraction with a non-zero denominator.' : result ? 'Correct.' : 'Not quite. Try again or show the worked solution.');
  };
  return (
    <section className="revision-tool">
      <h3>Further Mathematics practice</h3>
      <p>Original general practice. The mock topic list specifies unit numbers but does not verify these individual topics; check your teacher’s guidance.</p>
      <label>Topic
        <select value={topic} onChange={(event) => next(event.target.value)}>
          {TOPICS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <p>{problem.prompt}</p>
      <form onSubmit={check}>
        <label>Your answer <input type="text" inputMode="decimal" value={answer} onChange={(event) => { setAnswer(event.target.value); setFeedback(''); }} /></label>
        <div className="study-actions">
          <button type="submit" className="study-primary">Check answer</button>
          <button type="button" className="study-secondary" onClick={() => next()}>New question</button>
          <button type="button" className="study-secondary" onClick={() => setShowSolution(!showSolution)} aria-expanded={showSolution}>{showSolution ? 'Hide solution' : 'Show solution'}</button>
        </div>
      </form>
      {feedback && <p role="status">{feedback}</p>}
      {showSolution && <p><strong>Worked solution:</strong> {problem.solution}</p>}
      <p>Answers in this practice view are not currently saved to your progress.</p>
    </section>
  );
}
