import { useState } from 'react';
import { PROCESS_NOTES } from './CSProcesses.mjs';

export default function CSProcessNotes() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(PROCESS_NOTES[0].id);
  const filtered = PROCESS_NOTES.filter((note) => `${note.title} ${note.meta} ${note.steps.join(' ')} ${note.avoid}`.toLowerCase().includes(search.toLowerCase().trim()));
  const note = filtered.find((item) => item.id === selected) || filtered[0];
  return <section className="revision-tool cs-process-notes" aria-label="Computer Science process notes">
    <h3>Process notes</h3>
    <p>Your explanations for {PROCESS_NOTES.length} processes. Cover the steps, recall them in order, then check and adapt them to the question.</p>
    <label>Search processes <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="e.g. DNS, CPU, machine learning" /></label>
    {note ? <>
      <label>Process <select value={note.id} onChange={(event) => setSelected(Number(event.target.value))}>{filtered.map((item) => <option key={item.id} value={item.id}>{String(item.id).padStart(2, '0')}. {item.title}</option>)}</select></label>
      <article className="cs-process-note"><small>{note.meta}</small><h4>{note.title}</h4><ol>{note.steps.map((step, index) => <li key={`${note.id}-${index}`}>{step}</li>)}</ol><p><strong>Avoid:</strong> {note.avoid}</p></article>
    </> : <p role="status">No processes match your search.</p>}
    <details><summary>Exam context and sources</summary><p>These are your original revision notes, not official mark schemes. Priorities are study guidance, not predictions. The supervised-learning training sequence is enrichment; adapt your answer to the syllabus and the scenario.</p><p>Published Cambridge examples include processor components in the <a href="https://www.cambridgeinternational.org/Images/675878-2023-specimen-paper-1b-mark-scheme.pdf" target="_blank" rel="noreferrer">2023 specimen mark scheme</a> and DNS in the <a href="https://igcsearchive.com/papers/cambridge/0478/0478-12-MAR26-ms.pdf" target="_blank" rel="noreferrer">February/March 2026 Paper 12 mark scheme</a>. Check the <a href="https://www.cambridgeinternational.org/Images/697167-2026-2028-syllabus.pdf" target="_blank" rel="noreferrer">2026–2028 syllabus</a> for the full requirements.</p><p>References listed in your notes (not all independently verified):</p><ul><li><a href="https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/0478_s24_ms_13.pdf#page=9" target="_blank" rel="noreferrer">May/June 2024 Paper 13 · DNS</a></li><li><a href="https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/0478_s25_ms_12.pdf#page=14" target="_blank" rel="noreferrer">May/June 2025 Paper 12 · DNS and expert systems</a></li><li><a href="https://pastpapers.co/caie/IGCSE/Computer-Science-0478/2024-May-June/0478_s24_ms_12.pdf#page=7" target="_blank" rel="noreferrer">May/June 2024 Paper 12 · processor and detection</a></li><li><a href="https://pastpapers.co/caie/IGCSE/Computer-Science-0478/2025-May-June/0478_s25_ms_13.pdf#page=15" target="_blank" rel="noreferrer">May/June 2025 Paper 13 · error detection</a></li><li><a href="https://pastpapers.papacambridge.com/directories/CAIE/CAIE-pastpapers/upload/0478_m24_ms_12.pdf#page=9" target="_blank" rel="noreferrer">February/March 2024 Paper 12 · automated systems</a></li><li><a href="https://igunioneg.com/past-papers/cambridge/?download=force&amp;id=2&amp;view=%2FIGCSE%2FComputer+Science+0478%2F2024+Oct+Nov%2F0478_w24_ms_13.pdf#page=7" target="_blank" rel="noreferrer">October/November 2024 Paper 13 · automation and machine learning</a></li></ul></details>
  </section>;
}
