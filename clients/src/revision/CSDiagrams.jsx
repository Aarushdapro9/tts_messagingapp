import { useState } from 'react';
import { diagrams } from './csDiagrams.mjs';

function lines(text, limit = 19) {
 return text.split(' ').reduce((out, word) => {
  const last = out.length - 1;
  if (last >= 0 && (out[last] + ' ' + word).length <= limit) out[last] += ' ' + word;
  else out.push(word);
  return out;
 }, []);
}
export default function CSDiagrams() {
 const [id, setId] = useState(diagrams[0].id), [answer, setAnswer] = useState(''), [checked, setChecked] = useState(false), [arrows, setArrows] = useState([false, false]);
 const diagram = diagrams.find((item) => item.id === id);
 const flip = (index) => { setArrows((current) => current.map((value, i) => i === index ? !value : value)); setChecked(false); };
 const correct = answer === diagram.answer && arrows.every(Boolean);
 return <section className="revision-tool cs-centre"><h3>Interactive process diagrams</h3><label>Diagram<select value={id} onChange={(event) => { setId(event.target.value); setAnswer(''); setChecked(false); setArrows([false,false]); }}>{diagrams.map((item) => <option value={item.id} key={item.id}>{item.title}</option>)}</select></label>
 <p>Choose the missing component or relationship, then connect the stages in order. Arrows show the sequence of events, not necessarily a network route.</p>
 <svg className="cs-diagram-visual" viewBox="0 0 680 130" role="img" aria-label={`${diagram.title}: three stages with two editable arrows`}>
  {diagram.nodes.map((node, index) => <g key={index}><rect x={index*230+5} y="15" width="205" height="100" rx="10" fill="#1d2b3c" stroke="#8ba8c7" />{lines(node).map((line,i)=><text x={index*230+107} y={45+i*19} textAnchor="middle" fill="#fff" fontSize="14" key={i}>{line}</text>)}</g>)}
  {[0,1].map((index)=><g key={index}><line x1={index*230+211} y1="65" x2={index*230+234} y2="65" stroke={arrows[index] ? '#68d4a6' : '#9eabc0'} strokeWidth="3"/><text x={index*230+218} y="59" fill={arrows[index] ? '#68d4a6':'#fff'} fontSize="18">{arrows[index] ? '›' : '?'}</text></g>)}
 </svg>
 <div className="cs-diagram-mobile" aria-label={`${diagram.title} stages`}>{diagram.nodes.map((node,index)=><div key={index}><strong>{node}</strong>{index<diagram.nodes.length-1 && <span aria-label={arrows[index]?'connected to next stage':'not connected to next stage'}>{arrows[index]?'↓':'?'}</span>}</div>)}</div>
 <div className="cs-centre-modes">{arrows.map((connected,index)=><button type="button" key={index} aria-pressed={connected} onClick={()=>flip(index)}>{connected ? 'Disconnect' : 'Connect'} stage {index+1} to {index+2}</button>)}</div>
 <p>{diagram.prompt}</p><label>Choose an answer<select value={answer} onChange={(event) => { setAnswer(event.target.value); setChecked(false); }}><option value="">Choose an answer</option>{diagram.choices.map((choice) => <option key={choice}>{choice}</option>)}</select></label><button type="button" disabled={!answer} onClick={() => setChecked(true)}>Check diagram</button>{checked && <p role="status">{correct ? 'Correct. ' : answer !== diagram.answer ? 'Review the selected answer. ' : 'Connect both stages in order. '}{diagram.explanation}</p>}</section>;
}
