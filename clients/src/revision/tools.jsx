import React, { useState } from 'react';
import {
  checkComputerAnswer,
  checkMathAnswer,
  makeComputerQuestion,
  makeMathQuestion,
} from './tools.mjs';

function PracticeTool({ title, topics, generate, check, instructions }) {
  const [topic, setTopic] = useState(topics[0].value);
  const [question, setQuestion] = useState(() => generate(topics[0].value));
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState('');
  const [showSolution, setShowSolution] = useState(false);

  const next = (selectedTopic = topic) => {
    setTopic(selectedTopic);
    setQuestion(generate(selectedTopic));
    setAnswer('');
    setFeedback('');
    setShowSolution(false);
  };
  const submit = (event) => {
    event.preventDefault();
    const correct = check(answer, question, topic);
    setFeedback(
      correct === null
        ? instructions
        : correct
          ? 'Correct.'
          : 'Not quite. Try again or view the worked solution.'
    );
  };

  return (
    <section className="revision-tool">
      <h3>{title}</h3>
      <label>
        Practice topic
        <select value={topic} onChange={(event) => next(event.target.value)}>
          {topics.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <p>{question.prompt}</p>
      <form onSubmit={submit}>
        <label>
          Your answer
          <input
            value={answer}
            onChange={(event) => {
              setAnswer(event.target.value);
              setFeedback('');
            }}
            autoComplete="off"
          />
        </label>
        <div className="study-actions">
          <button type="submit" className="study-primary">
            Check answer
          </button>
          <button
            type="button"
            className="study-secondary"
            onClick={() => next()}
          >
            New question
          </button>
          <button
            type="button"
            className="study-secondary"
            onClick={() => setShowSolution(!showSolution)}
            aria-expanded={showSolution}
          >
            {showSolution ? 'Hide solution' : 'Show solution'}
          </button>
        </div>
      </form>
      {feedback && <p role="status">{feedback}</p>}
      {showSolution && (
        <p>
          <strong>Worked solution:</strong> {question.solution}
        </p>
      )}
    </section>
  );
}

export function MathsPractice() {
  return (
    <PracticeTool
      title="Mathematics practice"
      generate={makeMathQuestion}
      check={checkMathAnswer}
      instructions="Enter a number or fraction with a non-zero denominator."
      topics={[
        { value: 'fraction', label: 'Fractions' },
        { value: 'linear', label: 'Linear equations' },
        { value: 'percent', label: 'Percentages' },
        { value: 'pythagoras', label: 'Pythagoras' },
      ]}
    />
  );
}

export function ComputerSciencePractice() {
  return (
    <PracticeTool
      title="Computer Science practice"
      generate={makeComputerQuestion}
      check={checkComputerAnswer}
      instructions="Enter digits in the requested number system."
      topics={[
        { value: 'conversion', label: 'Decimal to binary' },
        { value: 'binary-addition', label: 'Binary addition' },
        { value: 'trace', label: 'Trace a simple loop' },
      ]}
    />
  );
}
