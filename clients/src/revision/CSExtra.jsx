import React, { useState } from 'react';
import { GATES, TRACE_EXERCISES, truthTable, markTruthTable, markTrace } from './CSExtra.mjs';

function TruthTableBuilder() {
  const [gate, setGate] = useState('AND');
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const rows = truthTable(gate);
  return (
    <section className="revision-tool">
      <h3>Truth-table builder</h3>
      <p>Choose an output for each combination of inputs.</p>
      <label>Logic gate
        <select value={gate} onChange={(event) => { setGate(event.target.value); setAnswers([]); setResult(null); }}>
          {GATES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </label>
      <div style={{ overflowX: 'auto' }}>
        <table>
          <caption>{gate} truth table</caption>
          <thead><tr><th scope="col">A</th>{gate !== 'NOT' && <th scope="col">B</th>}<th scope="col">Output</th></tr></thead>
          <tbody>{rows.map((row, index) => (
            <tr key={`${row.a}-${row.b ?? ''}`}>
              <td>{row.a}</td>{gate !== 'NOT' && <td>{row.b}</td>}
              <td><select aria-label={`Output when A is ${row.a}${gate === 'NOT' ? '' : ` and B is ${row.b}`}`} value={answers[index] ?? ''} onChange={(event) => {
                const next = [...answers]; next[index] = event.target.value; setAnswers(next); setResult(null);
              }}><option value="">Choose</option><option value="0">0</option><option value="1">1</option></select></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="study-actions">
        <button type="button" className="study-primary" onClick={() => setResult(markTruthTable(gate, answers))}>Check table</button>
        <button type="button" className="study-secondary" onClick={() => { setAnswers([]); setResult(null); }}>Clear</button>
      </div>
      {result && <p role="status">{result.completed < result.total ? `Complete all ${result.total} outputs before checking.` : `${result.correct} of ${result.total} outputs correct.`}</p>}
      <details><summary>Gate rules</summary><p>AND needs both inputs to be 1; OR needs at least one; XOR needs exactly one; NOT reverses its input.</p></details>
    </section>
  );
}

function TraceTableBuilder() {
  const [exerciseId, setExerciseId] = useState(TRACE_EXERCISES[0].id);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const exercise = TRACE_EXERCISES.find((item) => item.id === exerciseId);
  return (
    <section className="revision-tool">
      <h3>Pseudocode trace tables</h3>
      <p>Enter the variable's value after each iteration. These are fixed examples; the app does not execute student code.</p>
      <label>Example
        <select value={exerciseId} onChange={(event) => { setExerciseId(event.target.value); setAnswers([]); setResult(null); }}>
          {TRACE_EXERCISES.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}
        </select>
      </label>
      <pre style={{ whiteSpace: 'pre-wrap' }}><code>{exercise.code}</code></pre>
      <div style={{ overflowX: 'auto' }}>
        <table>
          <caption>Values after each iteration</caption>
          <thead><tr><th scope="col">Iteration (i)</th><th scope="col">{exercise.column}</th></tr></thead>
          <tbody>{exercise.inputs.map((value, index) => (
            <tr key={value}><td>{value}</td><td><input type="text" inputMode="numeric" aria-label={`${exercise.column} after iteration ${value}`} value={answers[index] ?? ''} onChange={(event) => {
              const next = [...answers]; next[index] = event.target.value; setAnswers(next); setResult(null);
            }} /></td></tr>
          ))}</tbody>
        </table>
      </div>
      <div className="study-actions">
        <button type="button" className="study-primary" onClick={() => setResult(markTrace(exercise, answers))}>Check trace</button>
        <button type="button" className="study-secondary" onClick={() => { setAnswers([]); setResult(null); }}>Clear</button>
      </div>
      {result && <p role="status">{result.completed < result.total ? 'Enter an integer in every row.' : `${result.correct} of ${result.total} values correct.`}</p>}
      <details><summary>Worked explanation</summary><p>{exercise.explanation}</p></details>
    </section>
  );
}

export default function CSExtra() {
  return <><TruthTableBuilder /><TraceTableBuilder /></>;
}
