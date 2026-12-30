import React, { useState } from 'react';
import { GATES, TRACE_EXERCISES, CIRCUITS, evaluateCircuit, truthTable, markTruthTable, markTrace } from './CSExtra.mjs';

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

function CircuitPractice() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const circuit = CIRCUITS[index];
  const result = evaluateCircuit(circuit);
  return <section className="revision-tool">
    <h3>Logic circuit diagrams</h3>
    <p>Follow the wires from left to right. Find the output of the first gate, then combine it with C.</p>
    <label>Diagram <select value={index} onChange={(event) => { setIndex(Number(event.target.value)); setAnswer(''); setChecked(false); }}>{CIRCUITS.map((item, i) => <option value={i} key={item.id}>Circuit {i + 1}</option>)}</select></label>
    <svg viewBox="0 0 440 180" role="img" aria-label={`Input A ${circuit.a} and B ${circuit.b} enter an ${circuit.left} gate. Its output and input C ${circuit.c} enter an ${circuit.right} gate. What is the final output?`} style={{ display: 'block', width: '100%', maxWidth: 550, height: 'auto' }}>
      <g fill="none" stroke="currentColor" strokeWidth="2"><path d="M55 40 H120 M55 80 H120 M200 60 H260 M55 140 H235 V100 H260 M340 80 H400" /><rect x="120" y="20" width="80" height="80" rx="8" /><rect x="260" y="40" width="80" height="80" rx="8" /></g>
      <g fill="currentColor" fontSize="17" textAnchor="middle"><text x="25" y="45">A={circuit.a}</text><text x="25" y="85">B={circuit.b}</text><text x="25" y="145">C={circuit.c}</text><text x="160" y="66">{circuit.left}</text><text x="300" y="86">{circuit.right}</text><text x="418" y="86">?</text></g>
    </svg>
    <label>Final output <select value={answer} onChange={(event) => { setAnswer(event.target.value); setChecked(false); }}><option value="">Choose</option><option value="0">0</option><option value="1">1</option></select></label>
    <div><button type="button" className="study-primary" onClick={() => setChecked(true)}>Check output</button></div>
    {checked && <p role="status">{answer === '' ? 'Choose 0 or 1 first.' : Number(answer) === result.output ? 'Correct.' : 'Not quite. Try following the first gate again.'}</p>}
    <details><summary>Worked explanation</summary><p>{circuit.a} {circuit.left} {circuit.b} = {result.intermediate}; then {result.intermediate} {circuit.right} {circuit.c} = {result.output}.</p></details>
  </section>;
}

export default function CSExtra() {
  return <><TruthTableBuilder /><CircuitPractice /><TraceTableBuilder /></>;
}
