import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { getCsPresentation, getCsPresentations, getCsRecall, saveCsRecall } from '../apis/study';
import { CS_RECALL } from './CSRecall.mjs';
import FadingCue from './FadingCue';
import CSProcessNotes from './CSProcessNotes';
import { PROCESS_FLASHCARDS } from './CSProcesses.mjs';
import './csFlashcards.css';

const CS_ARCHIVE_URL = `${process.env.PUBLIC_URL || ''}/computer-science/cs-presentations.zip`;
let archivePromise;

async function openPresentation(id) {
  if (!/^\d{2}$/.test(id)) throw new Error('Invalid presentation.');
  try {
    if (!archivePromise) archivePromise = fetch(CS_ARCHIVE_URL).then((response) => {
      if (!response.ok) throw new Error('Presentation archive is unavailable.');
      return response.arrayBuffer();
    }).then((buffer) => JSZip.loadAsync(buffer)).catch((error) => { archivePromise = null; throw error; });
    const archive = await archivePromise;
    const file = archive.file(`${id}.pdf`);
    if (!file) throw new Error('Presentation not found in archive.');
    return new Blob([await file.async('uint8array')], { type: 'application/pdf' });
  } catch (_) {
    // Also support the private local library during development.
    return getCsPresentation(id);
  }
}

// Original prompts and suggested points, informed by the supplied slides.
// These are revision aids, not quotations from official mark schemes.
export const CS_FLASHCARDS = [
  ['Number systems', 'How do you convert a binary integer to denary?', 'Add the place values of all columns containing 1.'],
  ['Number systems', 'How many binary bits correspond to one hexadecimal digit?', 'Four bits. Group binary digits into fours from the right.'],
  ['Number systems', 'What is overflow in fixed-width binary addition?', 'The result cannot be represented in the available number of bits.'],
  ['Number systems', 'How is a negative number represented in two’s complement?', 'For a fixed width, invert the bits of its positive magnitude and add one.'],
  ['Images and sound', 'How do you calculate uncompressed bitmap size?', 'Multiply width × height × colour depth to obtain bits; divide by 8 for bytes. Ignore metadata unless asked.'],
  ['Images and sound', 'What is sample rate?', 'The number of samples of an analogue signal taken each second, measured in hertz.'],
  ['Compression', 'How does lossless compression differ from lossy compression?', 'Lossless allows exact reconstruction; lossy discards information, so exact reconstruction is not possible.'],
  ['Transmission', 'What is the difference between serial and parallel transmission?', 'Serial sends bits sequentially; parallel sends multiple bits simultaneously using multiple data lines.'],
  ['Transmission', 'What does packet switching do?', 'It splits data into addressed packets that can travel through a network and be reassembled at the destination.'],
  ['Error detection', 'Why can a parity check miss an error?', 'An even number of bit changes can leave the overall parity unchanged.'],
  ['Security', 'What does a firewall do?', 'It monitors and filters network traffic according to configured rules.'],
  ['Security', 'What is phishing?', 'A deceptive message or website attempts to persuade someone to reveal information or perform an unsafe action.'],
  ['Security', 'What is the purpose of encryption?', 'It transforms plaintext into ciphertext so that only an authorised party with the appropriate key can recover the plaintext.'],
  ['Architecture', 'What does the program counter store?', 'The address of the next instruction to fetch.'],
  ['Architecture', 'What are the three stages of the instruction cycle?', 'Fetch the instruction, decode it, then execute it.'],
  ['Architecture', 'What does the arithmetic logic unit do?', 'It carries out arithmetic and logical operations.'],
  ['Storage', 'How do RAM and ROM differ?', 'RAM is volatile working memory; ROM is non-volatile and stores instructions needed when the computer starts.'],
  ['Storage', 'What is virtual memory?', 'A portion of secondary storage used to extend available working memory when needed; it is generally slower than RAM.'],
  ['Storage', 'Give one benefit and one drawback of cloud storage.', 'Files can be accessed across devices with a connection; access depends on connectivity and the provider.'],
  ['Devices', 'What is the role of a sensor?', 'It measures a physical quantity and provides data to a computer system.'],
  ['Devices', 'What does an actuator do?', 'It turns a control signal into a physical action, such as opening a valve.'],
  ['Automated systems', 'What is feedback in a control system?', 'Sensor readings measure the result of an action and inform the next control decision.'],
  ['Software', 'What does an operating system do?', 'It manages hardware and system resources and provides services and an interface for applications.'],
  ['Software', 'What is an interrupt?', 'A signal that requests the processor’s attention; the processor can suspend its current task to handle it.'],
  ['Software', 'How do a compiler and an interpreter differ?', 'A compiler translates a program into target code; an interpreter translates and executes instructions during execution.'],
  ['Software', 'What is an IDE?', 'An integrated development environment combines programming tools such as an editor, error diagnostics and debugging facilities.'],
  ['Networking', 'What does a router do?', 'It forwards packets between networks using routing information.'],
  ['Networking', 'What does DNS do?', 'It resolves domain names to IP addresses and provides other records.'],
  ['Web', 'How do the Internet and World Wide Web differ?', 'The Internet is a network of networks; the Web is a service accessed using it.'],
  ['Digital currency', 'What is a blockchain in a digital currency system?', 'A linked sequence of blocks containing transaction records, maintained according to the system’s rules.'],
  ...CS_RECALL,
];

export default function CSStudyResources() {
  const [presentations, setPresentations] = useState([]);
  const [selected, setSelected] = useState('');
  const [pdfUrl, setPdfUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [card, setCard] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [cueUsed, setCueUsed] = useState(false);
  const [topicFilter, setTopicFilter] = useState('All topics');
  const [deck, setDeck] = useState('core');
  const [remembered, setRemembered] = useState(() => new Set());
  const [needsReview, setNeedsReview] = useState(() => new Set());
  const [reviewMode, setReviewMode] = useState(false);
  const [schedule, setSchedule] = useState({});
  const [recallReady, setRecallReady] = useState(false);
  const [recallSaving, setRecallSaving] = useState(false);
  const [recallError, setRecallError] = useState('');
  useEffect(() => { let active = true; getCsPresentations().then((data) => { if (active) setPresentations(data.presentations || []); }).catch(() => { if (active) setError('Could not load the presentation library.'); }); return () => { active = false; }; }, []);
  useEffect(() => { let active = true; getCsRecall().then(({ cards }) => { if (!active) return; const saved = cards || {}; setSchedule(saved); setNeedsReview(new Set(Object.keys(saved).filter((id) => saved[id].needsReview).map(Number))); setRemembered(new Set(Object.keys(saved).filter((id) => !saved[id].needsReview).map(Number))); setRecallReady(true); }).catch(() => { if (active) setRecallError('Could not load your review schedule. Reload to retry.'); }); return () => { active = false; }; }, []);
  useEffect(() => {
    if (!selected) return undefined;
    let active = true; let objectUrl = '';
    setLoading(true); setError(''); setPdfUrl('');
    openPresentation(selected).then((blob) => { if (!active) return; objectUrl = URL.createObjectURL(blob); setPdfUrl(objectUrl); }).catch(() => { if (active) setError('Could not open the presentation. Check your connection and try again.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [selected]);
  const deckCards = deck === 'process' ? PROCESS_FLASHCARDS.map((item, index) => ({ item, index: 104 + index })) : CS_FLASHCARDS.map((item, index) => ({ item, index }));
  const available = deckCards.filter(({ item, index }) => (topicFilter === 'All topics' || item[0] === topicFilter) && (!reviewMode || needsReview.has(index)));
  const reviewableCount = deckCards.filter(({ item, index }) => needsReview.has(index) && (topicFilter === 'All topics' || item[0] === topicFilter)).length;
  const deckRemembered = deckCards.filter(({ index }) => remembered.has(index)).length;
  const deckMissed = deckCards.filter(({ index }) => needsReview.has(index)).length;
  const active = available[card] || available[0];
  const dueIndices = available.flatMap(({ index }, position) => schedule[index]?.dueAt && Date.parse(schedule[index].dueAt) <= Date.now() ? [position] : []);
  const [topic, question, answer] = active.item;
  const move = (step) => { setCard((current) => (current + step + available.length) % available.length); setShowAnswer(false); setCueUsed(false); };
  const markRemembered = async () => {
    setRecallSaving(true); setRecallError('');
    try { const result = await saveCsRecall(active.index, !cueUsed); setSchedule((current) => ({ ...current, [active.index]: result.card })); }
    catch (_) { setRecallError('Could not save your review. Check your connection and try again.'); setRecallSaving(false); return; }
    if (cueUsed) { setNeedsReview((current) => new Set([...current, active.index])); setRemembered((current) => { const next = new Set(current); next.delete(active.index); return next; }); move(1); setRecallSaving(false); return; }
    setRemembered((current) => new Set([...current, active.index]));
    setNeedsReview((current) => { const next = new Set(current); next.delete(active.index); return next; });
    if (reviewMode) { if (available.length === 1) { setReviewMode(false); setCard(0); } else setCard((current) => current % (available.length - 1)); setShowAnswer(false); setCueUsed(false); }
    else move(1);
    setRecallSaving(false);
  };
  const markForReview = async () => { setRecallSaving(true); setRecallError(''); try { const result = await saveCsRecall(active.index, false); setSchedule((current) => ({ ...current, [active.index]: result.card })); setNeedsReview((current) => new Set([...current, active.index])); setRemembered((current) => { const next = new Set(current); next.delete(active.index); return next; }); move(1); } catch (_) { setRecallError('Could not save your review. Check your connection and try again.'); } finally { setRecallSaving(false); } };
  return <>
    <section className="revision-tool cs-presentations">
      <h3>Computer Science presentations</h3>
      <p>Open the supplied presentations, including their original diagrams.</p>
      <small>The public presentation archive downloads on first use (about 37 MB).</small>
      <label>Presentation <select value={selected} onChange={(event) => setSelected(event.target.value)}><option value="">Choose a presentation</option>{presentations.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
      {loading && <p role="status">Opening presentation…</p>}
      {error && <p role="alert">{error}</p>}
      {pdfUrl && <><a href={pdfUrl} target="_blank" rel="noreferrer">Open presentation full screen</a><iframe title="Computer Science presentation" src={pdfUrl} style={{ width: '100%', height: 'min(75vh, 800px)', border: 0 }} /></>}
    </section>
    <CSProcessNotes />
    <section className="revision-tool cs-deck" aria-label="Computer Science flashcards" onKeyDown={(event) => { if (recallSaving || /^(INPUT|SELECT|TEXTAREA)$/.test(event.target.tagName)) return; if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1); } }}>
      <div className="cs-deck-heading"><div><p className="cs-deck-eyebrow">COMPUTER SCIENCE · ACTIVE RECALL</p><h3>Flashcards</h3><p>Think of your answer, then flip the card.</p></div><label>Topic <select aria-label="Flashcard topic" disabled={recallSaving} value={topicFilter} onChange={(event) => { setTopicFilter(event.target.value); setReviewMode(false); setCard(0); setShowAnswer(false); setCueUsed(false); }}><option>All topics</option>{[...new Set(deckCards.map(({ item }) => item[0]))].sort().map((name) => <option key={name}>{name}</option>)}</select></label></div>
      <div className="cs-deck-sets" role="group" aria-label="Flashcard set"><button type="button" className="study-secondary" aria-pressed={deck === 'core'} disabled={recallSaving} onClick={() => { setDeck('core'); setTopicFilter('All topics'); setReviewMode(false); setCard(0); setShowAnswer(false); setCueUsed(false); }}>Core concepts ({CS_FLASHCARDS.length})</button><button type="button" className="study-secondary" aria-pressed={deck === 'process'} disabled={recallSaving} onClick={() => { setDeck('process'); setTopicFilter('All topics'); setReviewMode(false); setCard(0); setShowAnswer(false); setCueUsed(false); }}>Processes ({PROCESS_FLASHCARDS.length})</button></div>
      <div className="cs-deck-progress"><span>{reviewMode ? 'Reviewing missed cards' : topic}</span><span>{card + 1} / {available.length}</span></div>
      <div className="cs-deck-track" role="progressbar" aria-label="Cards viewed" aria-valuemin={1} aria-valuemax={available.length} aria-valuenow={card + 1}><span style={{ width: `${((card + 1) / available.length) * 100}%` }} /></div>
      <button type="button" className={`cs-flashcard ${showAnswer ? 'is-answer' : ''} ${deck === 'process' && showAnswer ? 'is-process' : ''}`} disabled={recallSaving} aria-label={showAnswer ? 'Hide answer' : 'Show answer'} onClick={() => setShowAnswer(!showAnswer)}><span className="cs-flashcard-side">{showAnswer ? 'ANSWER' : 'QUESTION'}</span><span className="cs-flashcard-content">{showAnswer ? answer : question}</span><span className="cs-flashcard-flip">{showAnswer ? 'Tap to see question' : 'Tap to flip'}</span></button>
      <div className="cs-deck-navigation"><button type="button" className="study-secondary" aria-label="Previous" disabled={recallSaving} onClick={() => move(-1)}>← Previous</button><span>{card + 1} / {available.length}</span><button type="button" className="study-secondary" aria-label="Next" disabled={recallSaving} onClick={() => move(1)}>Next →</button></div>
      {!showAnswer && <FadingCue key={active.index} topic={topic} answer={answer} level={schedule[active.index]?.level || 0} onUse={() => setCueUsed(true)} />}
      {showAnswer && <div className="cs-deck-rating"><p>How did you do?</p><div className="study-actions"><button type="button" className="study-secondary" disabled={!recallReady || recallSaving} onClick={markForReview}>Review again later</button><button type="button" className="study-primary" disabled={!recallReady || recallSaving} onClick={markRemembered}>{cueUsed ? 'Remembered with a cue' : 'I remembered this'}</button></div></div>}
      <div className="cs-deck-review"><button type="button" className="study-secondary" disabled={recallSaving || (!reviewMode && reviewableCount === 0)} onClick={() => { setReviewMode((current) => !current); setCard(0); setShowAnswer(false); setCueUsed(false); }}>{reviewMode ? 'Return to all cards' : `Review missed cards (${reviewableCount})`}</button><button type="button" className="study-secondary" disabled={recallSaving || !dueIndices.length} onClick={() => { setCard(dueIndices.find((index) => index > card) ?? dueIndices[0]); setShowAnswer(false); setCueUsed(false); }}>Go to next due card ({dueIndices.length})</button></div>
      <small>{deckRemembered} remembered · {deckMissed} to revisit{schedule[active.index]?.dueAt && ` · Next review: ${new Date(schedule[active.index].dueAt).toLocaleString()}`}</small>
      {cueUsed && <small>Cued recall is scheduled for another review; it does not increase your independent recall level.</small>}
      {recallError && <p role="alert">{recallError}</p>}
      <small>Your progress is saved to your account. These are original suggested answers, not official mark schemes. Use the left and right arrow keys to move between cards.</small>
    </section>
  </>;
}
