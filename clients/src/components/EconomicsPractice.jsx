import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import JSZip from 'jszip';
import { getEconomicsStarterPaper } from '../apis/quest9';
import './economicsArcade.css';

// The worker is copied to public/ at build time so Vercel can serve a stable,
// standalone script instead of PDF.js attempting its broken fake-worker path.
GlobalWorkerOptions.workerSrc = `${process.env.PUBLIC_URL || ''}/pdf.worker.min.js`;

const DATABASE = 'quest9-economics-mcq-v1';
const PAPER_STORE = 'papers';
const QUESTION_STORE = 'questions';
const DRAFT_KEY = 'quest9-economics-active-session-v1';
const PUBLIC_ARCHIVE_URL = `${process.env.PUBLIC_URL || ''}/economics/cambridge-igcse-economics-0455-papers.zip`;
const MODES = [
  ['topic', 'Topic practice'],
  ['random', 'Random practice'],
  ['paper', 'Past paper'],
  ['exam', 'Timed exam'],
  ['mistakes', 'Mistakes'],
  ['weakness', 'Weakness practice'],
  ['daily', 'Daily challenge'],
  ['arcade', 'Classroom quiz'],
];

const createId = () =>
  window.crypto?.randomUUID?.() ||
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const today = () => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Singapore',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const value = (type) => parts.find((part) => part.type === type)?.value;
  return `${value('year')}-${value('month')}-${value('day')}`;
};
const textKey = (value) =>
  value
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .trim();
const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);
const classifyTopic = (questionText = '') => {
  const text = questionText.toLowerCase();
  if (
    /poverty|hdi|human development|developing countr|population|aid\b|living standard|inequality/.test(
      text
    )
  )
    return 'Economic development';
  if (
    /inflation|unemploy|gross domestic|gdp\b|exchange rate|balance of payment|trade deficit|economic growth|fiscal|monetary/.test(
      text
    )
  )
    return 'Government and the macroeconomy';
  if (
    /demand|supply|elasticity|market price|equilibrium|consumer|producer surplus|allocation of resource/.test(
      text
    )
  )
    return 'The allocation of resources';
  if (
    /firm|business|revenue|cost|production|labour|wage|profit|maximis|enterprise/.test(
      text
    )
  )
    return 'Microeconomic decision makers';
  return 'The basic economic problem';
};

function database() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore(PAPER_STORE, { keyPath: 'id' });
      db.createObjectStore(QUESTION_STORE, { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function readAll(store) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const request = db
      .transaction(store, 'readonly')
      .objectStore(store)
      .getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function savePaperAndQuestions(paper, questions) {
  const db = await database();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(
      [PAPER_STORE, QUESTION_STORE],
      'readwrite'
    );
    transaction.objectStore(PAPER_STORE).put(paper);
    questions.forEach((question) =>
      transaction.objectStore(QUESTION_STORE).put(question)
    );
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
}
async function saveQuestionUpdates(questions) {
  const db = await database();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(QUESTION_STORE, 'readwrite');
    questions.forEach((question) =>
      transaction.objectStore(QUESTION_STORE).put(question)
    );
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
}

function pageLines(items) {
  const rows = [];
  items
    .filter((item) => item.str?.trim())
    .forEach((item) => {
      const y = item.transform[5];
      let row = rows.find((candidate) => Math.abs(candidate.y - y) < 2);
      if (!row) {
        row = { y, items: [] };
        rows.push(row);
      }
      row.items.push({ text: item.str, x: item.transform[4] });
    });
  return rows
    .sort((a, b) => b.y - a.y)
    .map((row) => ({
      y: row.y,
      items: row.items.sort((a, b) => a.x - b.x),
      text: row.items
        .sort((a, b) => a.x - b.x)
        .map((item) => item.text)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim(),
    }));
}

async function extractPdfPages(file) {
  const data = new Uint8Array(await file.arrayBuffer());
  const task = getDocument({ data });
  const pdf = await task.promise;
  const pages = [];
  for (let page = 1; page <= pdf.numPages; page += 1) {
    const content = await pdf
      .getPage(page)
      .then((item) => item.getTextContent());
    const lines = pageLines(content.items);
    pages.push({ lines, text: lines.map((line) => line.text).join(' ') });
  }
  await pdf.destroy();
  return pages;
}

function answersFromText(pages) {
  const answers = new Map();
  pages
    .flatMap((page) => page.lines)
    .forEach((line) => {
      const [number, answer, marks, ...extra] = line.text.split(/\s+/);
      if (
        !extra.length &&
        /^([1-9]|[12]\d|30)$/.test(number) &&
        /^[A-D]$/.test(answer) &&
        marks === '1'
      )
        answers.set(Number(number), answer);
    });
  if (answers.size) return answers;
  pages
    .map((page) => page.text)
    .join('\n')
    .replace(/(?:^|\n|\s)(\d{1,2})\s+([A-D])(?=\s|$)/g, (_, number, answer) => {
      answers.set(Number(number), answer);
      return _;
    });
  return answers;
}

function questionsFromPages(pages, metadata, answers) {
  const questions = [];
  pages.forEach((page, pageIndex) => {
    const starts = page.lines
      .map((line, lineIndex) => ({
        line,
        lineIndex,
        number: Number(
          line.items.find(
            (item) => item.x < 65 && /^([1-9]|[12]\d|30)$/.test(item.text)
          )?.text
        ),
      }))
      .filter(
        (item) => item.number && item.line.items.some((piece) => piece.x >= 68)
      );
    starts.forEach((start, startIndex) => {
      const number = start.number;
      const end = starts[startIndex + 1]?.lineIndex ?? page.lines.length;
      const block = page.lines.slice(start.lineIndex, end);
      const optionLetters = (line, maxX = 88) =>
        line.items.filter(
          (item) => item.x >= 65 && item.x <= maxX && /^[A-D]$/.test(item.text)
        );
      const inlineRow = block
        .map((line, lineIndex) => ({
          line,
          lineIndex,
          letters: optionLetters(line, 450),
        }))
        .find((item) => item.letters.length === 4);
      const optionStarts = inlineRow
        ? inlineRow.letters.map((item) => ({
            line: inlineRow.line,
            lineIndex: inlineRow.lineIndex,
            label: item.text,
            item,
            inline: true,
          }))
        : block
            .map((line, lineIndex) => ({
              line,
              lineIndex,
              label: optionLetters(line)[0]?.text,
            }))
            .filter((item) => item.label);
      if (
        number < 1 ||
        number > 30 ||
        optionStarts.length !== 4 ||
        !answers.has(number)
      )
        return;
      const firstOptionLine = optionStarts[0].lineIndex;
      const stripQuestionNumber = (line) =>
        line.items
          .filter((item) => item.x >= 68)
          .map((item) => item.text)
          .join(' ')
          .trim();
      const questionText = block
        .slice(0, firstOptionLine)
        .map(stripQuestionNumber)
        .filter(Boolean)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      const options = {};
      optionStarts.forEach((option, optionIndex) => {
        const optionEnd =
          optionStarts[optionIndex + 1]?.lineIndex ?? block.length;
        if (option.inline) {
          const nextX = optionStarts[optionIndex + 1]?.item?.x ?? Infinity;
          options[option.label] = option.line.items
            .filter((item) => item.x > option.item.x && item.x < nextX)
            .map((item) => item.text)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
        } else {
          options[option.label] = block
            .slice(option.lineIndex, optionEnd)
            .map((line, index) =>
              index === 0
                ? line.items
                    .filter(
                      (item) =>
                        !(
                          item.x >= 65 &&
                          item.x <= 450 &&
                          item.text === option.label
                        )
                    )
                    .map((item) => item.text)
                    .join(' ')
                : line.text
            )
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
        }
      });
      if (
        !questionText ||
        ['A', 'B', 'C', 'D'].some((label) => !options[label])
      )
        return;
      questions.push({
        id: createId(),
        paperId: metadata.id,
        number,
        questionText,
        options,
        answer: answers.get(number),
        topic:
          metadata.topic && metadata.topic !== 'Uncategorised'
            ? metadata.topic
            : classifyTopic(questionText),
        year: metadata.year,
        session: metadata.session,
        variant: metadata.variant,
        sourcePage: pageIndex + 1,
        signature: textKey(
          `${questionText}-${options.A}-${options.B}-${options.C}-${options.D}`
        ),
        importedAt: new Date().toISOString(),
        source:
          metadata.source || 'User-imported question paper and mark scheme',
        attribution: metadata.attribution || '',
      });
    });
  });
  return questions;
}

function questionExplanation(question) {
  if (!question) return 'This question is no longer installed on this device.';
  return `Answer ${question.answer} is the imported answer-key selection. The app does not invent an official explanation; add your own note after checking the official mark scheme.`;
}

function base64PdfFile(base64, name) {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1)
    bytes[index] = binary.charCodeAt(index);
  return new File([bytes], name, { type: 'application/pdf' });
}

function archivePairKey(name) {
  const match = name
    .replace(/ \(\d+\)(?=\.pdf$)/i, '')
    .match(/^(.*)\s+(QP|MS)\.pdf$/i);
  return match ? { key: match[1], kind: match[2].toUpperCase() } : null;
}

function archiveMetadata(key) {
  const year = key.match(/20\d{2}/)?.[0] || '';
  const session = key.startsWith('June')
    ? 'May/June'
    : key.startsWith('November')
      ? 'Oct/Nov'
      : key.startsWith('March')
        ? 'Feb/March'
        : 'Specimen';
  const variant = key.match(/\(v(\d+)\)/i)?.[1] || '';
  return {
    year,
    session,
    variant,
    topic: 'Uncategorised',
    title: `Cambridge IGCSE Economics 0455 ${key}`,
    source: 'Authorised local Economics ZIP',
    attribution:
      '© Cambridge University Press & Assessment. Imported for private, non-commercial educational use.',
  };
}

function QuestionPagePreview({ file, pageNumber }) {
  const canvas = useRef(null);
  const [status, setStatus] = useState('Loading original page...');
  useEffect(() => {
    let cancelled = false;
    let loadedPdf;
    const draw = async () => {
      try {
        const data = new Uint8Array(await file.arrayBuffer());
        loadedPdf = await getDocument({ data }).promise;
        const page = await loadedPdf.getPage(pageNumber);
        const viewport = page.getViewport({ scale: 1.5 });
        const target = canvas.current;
        if (cancelled || !target) return;
        target.width = viewport.width;
        target.height = viewport.height;
        await page.render({ canvasContext: target.getContext('2d'), viewport })
          .promise;
        if (!cancelled) setStatus('');
      } catch {
        if (!cancelled)
          setStatus(
            'Unable to preview this page. Use Open original page to inspect the source PDF.'
          );
      }
    };
    draw();
    return () => {
      cancelled = true;
      loadedPdf?.destroy();
    };
  }, [file, pageNumber]);
  return (
    <div className="mcq-source-page">
      <p>Original page {pageNumber} - diagrams, tables and graphs</p>
      {status && <span>{status}</span>}
      <canvas ref={canvas} className={status ? 'loading' : ''} />
    </div>
  );
}

function ArcadeQuiz({
  session,
  question,
  paper,
  index,
  answers,
  score,
  streak,
  onAnswer,
  onNext,
  onFinish,
  onExit,
}) {
  const selected = answers[question.id];
  const correct = selected === question.answer;
  const isLast = index === session.ids.length - 1;

  return (
    <section className="economics-practice arcade-quiz">
      <header className="arcade-topbar">
        <div>
          <p>ECONOMICS QUICK QUIZ</p>
          <strong>
            Question {index + 1} / {session.ids.length}
          </strong>
        </div>
        <div className="arcade-score">
          <span>
            Score <b>{score}</b>
          </span>
          <span>
            Streak <b>{streak} 🔥</b>
          </span>
          <button type="button" className="quiet-button" onClick={onExit}>
            Leave quiz
          </button>
        </div>
      </header>
      <main className="arcade-question-card">
        <div className="arcade-question-number">{question.number}</div>
        <p className="arcade-topic">
          {question.topic} · {question.year || 'Imported paper'}{' '}
          {question.session}
        </p>
        <h2>{question.questionText}</h2>
        {paper?.questionPdf && (
          <details className="arcade-source">
            <summary>View the original paper page, graphs and diagrams</summary>
            <QuestionPagePreview
              file={paper.questionPdf}
              pageNumber={question.sourcePage}
            />
          </details>
        )}
      </main>
      <div className="arcade-options" aria-label="Answer choices">
        {['A', 'B', 'C', 'D'].map((choice, choiceIndex) => {
          const state = selected
            ? choice === question.answer
              ? ' correct'
              : choice === selected
                ? ' incorrect'
                : ' muted'
            : '';
          return (
            <button
              key={choice}
              type="button"
              className={`arcade-answer option-${choiceIndex + 1}${state}`}
              disabled={Boolean(selected)}
              onClick={() => onAnswer(choice)}
            >
              <b>{choice}</b>
              <span>{question.options[choice]}</span>
            </button>
          );
        })}
      </div>
      {selected && (
        <aside
          className={`arcade-feedback ${correct ? 'correct' : 'incorrect'}`}
        >
          <strong>
            {correct
              ? 'Correct — nice work!'
              : `Not quite — the answer is ${question.answer}.`}
          </strong>
          <p>{questionExplanation(question)}</p>
          <small>
            The answer key is from the matched official mark scheme. The
            explanation is app guidance, not an official examiner explanation.
          </small>
        </aside>
      )}
      <footer className="arcade-actions">
        <span>
          {selected
            ? correct
              ? '+100 points'
              : 'Keep going — the next question is ready.'
            : 'Pick an answer, or use A, B, C or D on your keyboard.'}
        </span>
        {selected && !isLast && (
          <button type="button" onClick={onNext}>
            Next question →
          </button>
        )}
        {selected && isLast && (
          <button type="button" onClick={onFinish}>
            Finish and save →
          </button>
        )}
      </footer>
    </section>
  );
}

export default function EconomicsPractice({
  state,
  persist,
  persistEconomics,
  onResetProgress,
  initialMode = 'random',
  initialTopic = 'All topics',
  draftStorageKey = DRAFT_KEY,
}) {
  const launchParams = new URLSearchParams(window.location.search);
  const launchMode = launchParams.get('mode') || initialMode;
  const launchTopic = launchParams.get('topic') || initialTopic;
  const [questions, setQuestions] = useState([]);
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState(launchMode);
  const [topic, setTopic] = useState(launchTopic);
  const [paperId, setPaperId] = useState('');
  const [count, setCount] = useState(10);
  const [session, setSession] = useState(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flags, setFlags] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const [importDraft, setImportDraft] = useState({
    year: '',
    session: 'May/June',
    variant: '11',
    topic: 'Uncategorised',
  });
  const [questionPdf, setQuestionPdf] = useState(null);
  const [markPdf, setMarkPdf] = useState(null);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState(
    'Preparing the authorised Economics library for this device…'
  );
  const fileUrls = useRef([]);
  const starterRequested = useRef(false);
  const progress = state.economicsPractice || {
    attempts: [],
    sessions: [],
    dailyChallenges: {},
  };
  const refresh = async () => {
    setLoading(true);
    try {
      const [storedQuestions, storedPapers] = await Promise.all([
        readAll(QUESTION_STORE),
        readAll(PAPER_STORE),
      ]);
      const classified = storedQuestions.map((question) =>
        question.topic === 'Uncategorised'
          ? { ...question, topic: classifyTopic(question.questionText) }
          : question
      );
      const changed = classified.filter(
        (question, index) => question !== storedQuestions[index]
      );
      if (changed.length) await saveQuestionUpdates(changed);
      setQuestions(
        classified.sort(
          (a, b) => a.year.localeCompare(b.year) || a.number - b.number
        )
      );
      setPapers(
        storedPapers.sort((a, b) => b.importedAt.localeCompare(a.importedAt))
      );
      return classified;
    } catch {
      setNotice('Local question storage is unavailable in this browser.');
      return [];
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    let cancelled = false;
    document
      .querySelector('.mcq-import input[type="file"]')
      ?.setAttribute('accept', 'application/pdf,.pdf,application/zip,.zip');
    const initialise = async () => {
      const storedQuestions = await refresh();
      if (cancelled || storedQuestions.length || starterRequested.current)
        return;
      starterRequested.current = true;
      await installPublicArchive();
    };
    initialise();
    const urls = fileUrls.current;
    return () => {
      cancelled = true;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
    // The starter import is intentionally a one-time, per-device bootstrap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!session?.timed || submitted) return undefined;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [session, submitted]);
  useEffect(() => {
    if (!session || submitted) return;
    const draft = {
      session,
      index,
      answers,
      flags,
      startedAt,
      savedAt: Date.now(),
    };
    localStorage.setItem(draftStorageKey, JSON.stringify(draft));
  }, [session, index, answers, flags, startedAt, submitted, draftStorageKey]);
  useEffect(() => {
    const draft = JSON.parse(localStorage.getItem(draftStorageKey) || 'null');
    if (draft?.session?.ids?.length) {
      setSession(draft.session);
      setIndex(draft.index || 0);
      setAnswers(draft.answers || {});
      setFlags(draft.flags || {});
      setStartedAt(draft.startedAt || Date.now());
      setNotice('Resumed your saved Economics practice session.');
    }
  }, [draftStorageKey]);
  useEffect(() => {
    const onKey = (event) => {
      if (
        !session ||
        submitted ||
        event.target.matches('input,textarea,select')
      )
        return;
      const key = event.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(key))
        setAnswers((current) =>
          session.mode === 'arcade' && current[session.ids[index]]
            ? current
            : { ...current, [session.ids[index]]: key }
        );
      if (event.key === 'ArrowRight')
        setIndex((current) => Math.min(session.ids.length - 1, current + 1));
      if (event.key === 'ArrowLeft')
        setIndex((current) => Math.max(0, current - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, index, submitted]);

  const topics = [
    'All topics',
    ...new Set(questions.map((question) => question.topic)),
  ];
  const questionMap = useMemo(
    () => new Map(questions.map((question) => [question.id, question])),
    [questions]
  );
  const activeQuestion = session ? questionMap.get(session.ids[index]) : null;
  const sourcePaper = papers.find(
    (paper) => paper.id === activeQuestion?.paperId
  );
  const secondsLeft = session?.timed ? Math.max(0, session.endsAt - now) : null;
  useEffect(() => {
    if (secondsLeft === 0 && session && !submitted) setSubmitted(true);
  }, [secondsLeft, session, submitted]);

  const begin = () => {
    let pool =
      topic === 'All topics'
        ? questions
        : questions.filter((question) => question.topic === topic);
    if (mode === 'paper')
      pool = questions.filter((question) => question.paperId === paperId);
    if (mode === 'mistakes') {
      const missed = new Set(
        progress.attempts
          .filter((attempt) => !attempt.correct)
          .map((attempt) => attempt.questionSignature || attempt.questionId)
      );
      pool = questions.filter(
        (question) => missed.has(question.signature) || missed.has(question.id)
      );
    }
    if (mode === 'weakness') {
      const totals = {};
      progress.attempts.forEach((attempt) => {
        const question = questionMap.get(attempt.questionId);
        if (!question) return;
        const item = totals[question.topic] || { correct: 0, count: 0 };
        item.count += 1;
        item.correct += attempt.correct ? 1 : 0;
        totals[question.topic] = item;
      });
      const weakest = Object.entries(totals).sort(
        ([, a], [, b]) => a.correct / a.count - b.correct / b.count
      )[0]?.[0];
      if (weakest)
        pool = questions.filter((question) => question.topic === weakest);
    }
    if (
      mode === 'random' ||
      mode === 'topic' ||
      mode === 'weakness' ||
      mode === 'arcade'
    )
      pool = shuffle(pool).slice(
        0,
        Math.max(1, Math.min(30, Number(count) || 10))
      );
    if (mode === 'daily') pool = shuffle(pool).slice(0, 5);
    if (mode === 'exam') pool = shuffle(pool).slice(0, 30);
    if (!pool.length) {
      if (mode === 'mistakes')
        setNotice('No incorrect imported questions yet.');
      else if (importing)
        setNotice(
          'Your authorised question library is still being prepared. The first complete paper will appear automatically.'
        );
      else
        setNotice(
          'No validated questions are installed yet. Select Install question library below.'
        );
      return;
    }
    const timed = mode === 'exam';
    const started = Date.now();
    setSession({
      id: createId(),
      mode,
      ids: pool.map((question) => question.id),
      timed,
      endsAt: timed ? started + 45 * 60 * 1000 : null,
      title: timed
        ? 'Timed Paper 1 simulation'
        : MODES.find(([id]) => id === mode)?.[1] || 'Practice',
    });
    setIndex(0);
    setAnswers({});
    setFlags({});
    setSubmitted(false);
    setShowResults(false);
    setStartedAt(started);
    setNow(started);
    setNotice(
      timed && pool.length < 30
        ? `Only ${pool.length} validated questions are available; add more papers for a full 30-question exam.`
        : ''
    );
  };
  const answer = (choice) => {
    if (
      !activeQuestion ||
      submitted ||
      (session?.mode === 'arcade' && answers[activeQuestion.id])
    )
      return;
    setAnswers((current) => ({ ...current, [activeQuestion.id]: choice }));
  };
  const finish = async () => {
    if (!session) return;
    if (session.resultSaved) {
      setShowResults(false);
      setSession(null);
      setSubmitted(false);
      return;
    }
    const completedAt = Date.now();
    const records = session.ids.map((id) => ({
      id: `${session.id}:${id}`,
      questionId: id,
      questionSignature: questionMap.get(id)?.signature || id,
      selected: answers[id] || null,
      correct: answers[id] === questionMap.get(id)?.answer,
      skipped: !answers[id],
      topic: questionMap.get(id)?.topic,
      mode: session.mode,
      completedAt: new Date(completedAt).toISOString(),
      elapsedMs: Math.round(
        (completedAt - startedAt) / Math.max(1, session.ids.length)
      ),
    }));
    const correct = records.filter((record) => record.correct).length;
    const xp =
      correct * 5 +
      (session.mode === 'paper' || session.mode === 'exam' ? 25 : 0);
    const summary = {
      id: session.id,
      mode: session.mode,
      date: new Date(completedAt).toISOString(),
      total: records.length,
      correct,
      score: Math.round((correct / records.length) * 100),
      durationMs: completedAt - startedAt,
    };
    const nextProgress = {
      attempts: [...progress.attempts, ...records].slice(-1500),
      sessions: [...progress.sessions, summary].slice(-100),
      dailyChallenges: {
        ...progress.dailyChallenges,
        [today()]: (progress.dailyChallenges?.[today()] || 0) + records.length,
      },
    };
    const transaction = {
      id: `economics:${session.id}`,
      amount: xp,
      createdAt: summary.date,
      note: `${summary.title || session.title}: ${correct}/${records.length}`,
    };
    const saved = persistEconomics
      ? await persistEconomics(
          nextProgress,
          transaction,
          `Economics session synced: ${correct}/${records.length}, +${xp} XP.`
        )
      : await persist(
          {
            ...state,
            economicsPractice: nextProgress,
            xpTransactions: [
              ...state.xpTransactions.filter(
                (item) => item.id !== transaction.id
              ),
              transaction,
            ],
          },
          `Economics session saved: ${correct}/${records.length}, +${xp} XP.`
        );
    if (!saved && persistEconomics) return;
    setSession({ ...session, resultSaved: true });
    setSubmitted(true);
    setShowResults(true);
    localStorage.removeItem(draftStorageKey);
  };
  const openSource = () => {
    const paper = papers.find((item) => item.id === activeQuestion?.paperId);
    if (!paper?.questionPdf) return;
    const url = URL.createObjectURL(paper.questionPdf);
    fileUrls.current.push(url);
    window.open(
      `${url}#page=${activeQuestion.sourcePage}`,
      '_blank',
      'noopener,noreferrer'
    );
  };
  const importPair = async (paperFile, schemeFile, metadata) => {
    setImporting(true);
    setNotice('Reading PDFs and validating question/answer pairs...');
    try {
      const [questionPages, markPages] = await Promise.all([
        extractPdfPages(paperFile),
        extractPdfPages(schemeFile),
      ]);
      const paper = {
        id: createId(),
        ...metadata,
        questionPdf: paperFile,
        markPdf: schemeFile,
        importedAt: new Date().toISOString(),
      };
      const answersFromScheme = answersFromText(markPages);
      const candidates = questionsFromPages(
        questionPages,
        paper,
        answersFromScheme
      );
      const existing = new Set(questions.map((question) => question.signature));
      const unique = candidates.filter(
        (question) => !existing.has(question.signature)
      );
      if (answersFromScheme.size !== 30)
        throw new Error(
          `The mark scheme supplied ${answersFromScheme.size} answer keys; a Paper 1 import needs 30 validated keys.`
        );
      if (unique.length !== 30)
        throw new Error(
          `Only ${unique.length} of 30 questions could be validated. Nothing was imported, so check the matching PDF pair.`
        );
      await savePaperAndQuestions({ ...paper, count: unique.length }, unique);
      await refresh();
      setQuestionPdf(null);
      setMarkPdf(null);
      setNotice(
        `Imported and validated all ${unique.length} questions. Original PDFs remain only on this device.`
      );
    } catch (error) {
      setNotice(
        error.message ||
          'Import failed. For scanned PDFs, use text-selectable copies or import a manually prepared question bank.'
      );
    } finally {
      setImporting(false);
    }
  };
  const importPapers = async () => {
    if (questionPdf?.name?.toLowerCase().endsWith('.zip')) {
      await importArchive(questionPdf);
      return;
    }
    if (!questionPdf && !markPdf) {
      await importStarterPaper();
      return;
    }
    if (!questionPdf || !markPdf) {
      setNotice(
        'Select both a question paper and its matching mark scheme, or clear both fields to add the authorised starter paper.'
      );
      return;
    }
    await importPair(questionPdf, markPdf, {
      ...importDraft,
      source: 'User-imported local PDFs',
    });
  };
  const installPublicArchive = async () => {
    try {
      setImporting(true);
      setNotice('Downloading the authorised Economics archive…');
      const response = await fetch(PUBLIC_ARCHIVE_URL);
      if (!response.ok)
        throw new Error(`Archive download failed (${response.status}).`);
      const blob = await response.blob();
      await importArchive(
        new File([blob], '0455-authorised-papers.zip', {
          type: 'application/zip',
        })
      );
    } catch (error) {
      setNotice(
        error.message || 'The authorised archive could not be installed.'
      );
      await importStarterPaper();
    } finally {
      setImporting(false);
    }
  };
  const importArchive = async (archive) => {
    setImporting(true);
    setNotice(
      'Reading authorised Economics archive and matching question papers to mark schemes...'
    );
    try {
      const zip = await JSZip.loadAsync(archive);
      const pairs = new Map();
      Object.values(zip.files)
        .filter((entry) => !entry.dir && /\.pdf$/i.test(entry.name))
        .forEach((entry) => {
          const name = entry.name.split('/').pop();
          const parsed = archivePairKey(name);
          if (!parsed) return;
          pairs.set(parsed.key, {
            ...(pairs.get(parsed.key) || {}),
            [parsed.kind]: { entry, name },
          });
        });
      const existing = new Set(questions.map((question) => question.signature));
      let imported = 0;
      let skipped = 0;
      let firstProblem = '';
      for (const [key, pair] of pairs) {
        if (!pair.QP || !pair.MS) {
          skipped += 1;
          continue;
        }
        setNotice(
          `Validating ${key} (${imported + skipped + 1} of ${pairs.size})...`
        );
        try {
          const [questionFile, schemeFile] = await Promise.all([
            pair.QP.entry
              .async('blob')
              .then(
                (blob) =>
                  new File([blob], pair.QP.name, { type: 'application/pdf' })
              ),
            pair.MS.entry
              .async('blob')
              .then(
                (blob) =>
                  new File([blob], pair.MS.name, { type: 'application/pdf' })
              ),
          ]);
          const [questionPages, markPages] = await Promise.all([
            extractPdfPages(questionFile),
            extractPdfPages(schemeFile),
          ]);
          const paper = {
            id: createId(),
            ...archiveMetadata(key),
            questionPdf: questionFile,
            markPdf: schemeFile,
            importedAt: new Date().toISOString(),
          };
          const answers = answersFromText(markPages);
          const candidates = questionsFromPages(questionPages, paper, answers);
          const unique = candidates.filter(
            (question) => !existing.has(question.signature)
          );
          if (answers.size !== 30 || unique.length !== 30) {
            skipped += 1;
            if (!firstProblem)
              firstProblem = `${key}: found ${answers.size} answer keys and ${unique.length} readable questions.`;
            continue;
          }
          const paperRecord = { ...paper, count: unique.length };
          unique.forEach((question) => existing.add(question.signature));
          await savePaperAndQuestions(paperRecord, unique);
          imported += 1;
          // One saved Paper 1 is enough to start practice; the remaining archive
          // continues in the background instead of keeping the UI empty.
          setQuestions((current) =>
            [...current, ...unique]
              .filter(
                (question, index, list) =>
                  list.findIndex((item) => item.id === question.id) === index
              )
              .sort(
                (a, b) =>
                  a.importedAt.localeCompare(b.importedAt) ||
                  a.number - b.number
              )
          );
          setPapers((current) => [
            paperRecord,
            ...current.filter((item) => item.id !== paperRecord.id),
          ]);
          setNotice(
            imported === 1
              ? `First paper installed: ${unique.length} questions are ready to practise. Preparing additional papers in the background…`
              : `${imported} papers installed (${imported * 30} questions ready). Preparing additional papers in the background…`
          );
        } catch (pairError) {
          skipped += 1;
          if (!firstProblem)
            firstProblem = `${key}: ${pairError.message || 'could not be read'}`;
        }
      }
      await refresh();
      setQuestionPdf(null);
      setMarkPdf(null);
      setNotice(
        imported
          ? `Installed ${imported} complete papers (${imported * 30} questions). ${skipped} incomplete or non-standard pairs were skipped safely.`
          : `No complete Paper 1 pair could be installed. ${firstProblem || 'Try Install question library again; the archive stays available.'}`
      );
    } catch (error) {
      setNotice(error.message || 'Unable to read this ZIP archive.');
    } finally {
      setImporting(false);
    }
  };
  const importStarterPaper = async () => {
    try {
      setImporting(true);
      setNotice('Retrieving the authorised June 2024 Paper 1 starter set...');
      const starter = await getEconomicsStarterPaper();
      const questionFile = base64PdfFile(
        starter.questionPdf,
        '0455-11-june-2024-question-paper.pdf'
      );
      const schemeFile = base64PdfFile(
        starter.markSchemePdf,
        '0455-11-june-2024-mark-scheme.pdf'
      );
      setImporting(false);
      await importPair(questionFile, schemeFile, {
        ...starter.metadata,
        source: 'Authorised PMT/Cambridge starter import',
      });
    } catch (error) {
      setImporting(false);
      setNotice(
        error.response?.data?.message ||
          'The authorised starter paper could not be retrieved.'
      );
    }
  };
  if (!loading && !questions.length)
    return (
      <section className="quest9-card economics-practice mcq-library-install">
        <p>IGCSE ECONOMICS 0455 · PAPER 1</p>
        <h2>Install your authorised question library</h2>
        <span>
          The first validated 30-question paper becomes available immediately.
          The rest of the authorised archive then installs on this device in the
          background.
        </span>
        <button
          type="button"
          disabled={importing}
          onClick={() => {
            starterRequested.current = true;
            installPublicArchive();
          }}
        >
          {importing
            ? 'Preparing question library…'
            : 'Install question library'}
        </button>
        <a href={PUBLIC_ARCHIVE_URL} download>
          Download the authorised archive
        </a>
        {notice && <p className="mcq-notice">{notice}</p>}
      </section>
    );
  if (session?.mode === 'arcade' && activeQuestion) {
    const answeredIds = session.ids.slice(0, index + 1);
    const score = session.ids.reduce(
      (total, id) =>
        total + (answers[id] === questionMap.get(id)?.answer ? 100 : 0),
      0
    );
    const streak = answeredIds.reduce(
      (total, id) =>
        answers[id] === questionMap.get(id)?.answer
          ? total + 1
          : answers[id]
            ? 0
            : total,
      0
    );
    return (
      <ArcadeQuiz
        session={session}
        question={activeQuestion}
        paper={sourcePaper}
        index={index}
        answers={answers}
        score={score}
        streak={streak}
        onAnswer={answer}
        onNext={() =>
          setIndex((value) => Math.min(session.ids.length - 1, value + 1))
        }
        onFinish={finish}
        onExit={() => {
          localStorage.removeItem(draftStorageKey);
          setSession(null);
        }}
      />
    );
  }
  const totals = progress.attempts.reduce(
    (result, attempt) => ({
      correct: result.correct + (attempt.correct ? 1 : 0),
      count: result.count + 1,
      skipped: result.skipped + (attempt.skipped ? 1 : 0),
      ms: result.ms + (attempt.elapsedMs || 0),
    }),
    { correct: 0, count: 0, skipped: 0, ms: 0 }
  );
  const byTopic = topics
    .filter((item) => item !== 'All topics')
    .map((item) => {
      const attempts = progress.attempts.filter(
        (attempt) => attempt.topic === item
      );
      return {
        topic: item,
        count: attempts.length,
        accuracy: attempts.length
          ? Math.round(
              (attempts.filter((attempt) => attempt.correct).length /
                attempts.length) *
                100
            )
          : 0,
      };
    })
    .sort((a, b) => a.accuracy - b.accuracy);
  if (loading)
    return (
      <section className="quest9-card economics-practice">
        <h2>Economics practice is loading…</h2>
      </section>
    );
  const sessionRecords = session
    ? session.ids.map((id, questionIndex) => {
        const question = questionMap.get(id);
        const selected = answers[id] || null;
        return {
          id,
          question,
          questionIndex,
          selected,
          correct: selected === question?.answer,
        };
      })
    : [];
  const sessionCorrect = sessionRecords.filter(
    (record) => record.correct
  ).length;
  const sessionMistakes = sessionRecords.filter((record) => !record.correct);
  const currentPaperResult = session?.resultSaved
    ? {
        id: session.id,
        mode: session.mode,
        date: new Date().toISOString(),
        score: Math.round(
          (sessionCorrect / Math.max(1, sessionRecords.length)) * 100
        ),
      }
    : null;
  const paperHistory = Array.from(
    new Map(
      [...(progress.sessions || []), currentPaperResult]
        .filter((item) => item && ['paper', 'exam'].includes(item.mode))
        .map((item) => [item.id, item])
    ).values()
  )
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(-10);
  const historyPoints = paperHistory
    .map((item, itemIndex) => {
      const x =
        paperHistory.length === 1
          ? 50
          : 5 + (itemIndex / (paperHistory.length - 1)) * 90;
      const y = 94 - Math.max(0, Math.min(100, item.score || 0)) * 0.84;
      return `${x},${y}`;
    })
    .join(' ');
  const leaveResults = () => {
    setShowResults(false);
    setSession(null);
    setSubmitted(false);
  };
  const reviewMistakes = () => {
    const firstMistake = sessionMistakes[0];
    if (firstMistake) setIndex(firstMistake.questionIndex);
    setShowResults(false);
  };
  if (session?.resultSaved && showResults)
    return (
      <section className="economics-practice paper-results">
        <header className="economics-session-heading">
          <div>
            <p>IGCSE ECONOMICS 0455 · PAPER 1</p>
            <h2>{session.title} results</h2>
            <span>
              Your attempt has been saved and synced before this review.
            </span>
          </div>
          <button type="button" className="quiet-button" onClick={leaveResults}>
            Back to dashboard
          </button>
        </header>
        <section className="paper-results-hero">
          <div>
            <span>Score</span>
            <strong>
              {sessionCorrect}/{sessionRecords.length}
            </strong>
            <small>
              {Math.round(
                (sessionCorrect / Math.max(1, sessionRecords.length)) * 100
              )}
              % correct
            </small>
          </div>
          <div>
            <span>To revisit</span>
            <strong>{sessionMistakes.length}</strong>
            <small>incorrect or skipped questions</small>
          </div>
          <div>
            <span>Time taken</span>
            <strong>
              {Math.max(1, Math.round((Date.now() - startedAt) / 60000))} min
            </strong>
            <small>for this attempt</small>
          </div>
        </section>
        <section className="quest9-card paper-history-chart">
          <div className="section-heading">
            <div>
              <p>IMPROVEMENT</p>
              <h3>Past-paper score trend</h3>
            </div>
            <span>
              {paperHistory.length} saved paper
              {paperHistory.length === 1 ? '' : 's'}
            </span>
          </div>
          {paperHistory.length ? (
            <>
              <svg
                viewBox="0 0 100 100"
                role="img"
                aria-label="Past-paper score trend"
              >
                <line x1="5" y1="10" x2="95" y2="10" />
                <line x1="5" y1="52" x2="95" y2="52" />
                <line x1="5" y1="94" x2="95" y2="94" />
                <polyline points={historyPoints} />
                {paperHistory.map((item, itemIndex) => {
                  const x =
                    paperHistory.length === 1
                      ? 50
                      : 5 + (itemIndex / (paperHistory.length - 1)) * 90;
                  const y =
                    94 - Math.max(0, Math.min(100, item.score || 0)) * 0.84;
                  return (
                    <circle key={item.id} cx={x} cy={y} r="2.5">
                      <title>{`${item.score}% · ${new Date(item.date).toLocaleDateString()}`}</title>
                    </circle>
                  );
                })}
              </svg>
              <div className="paper-history-labels">
                <span>{paperHistory[0]?.score}% first</span>
                <span>
                  {paperHistory[paperHistory.length - 1]?.score}% latest
                </span>
              </div>
            </>
          ) : (
            <p className="mcq-notice">
              Complete a past paper or timed exam to build your improvement
              graph.
            </p>
          )}
        </section>
        <section className="quest9-card paper-mistakes">
          <div className="section-heading">
            <div>
              <p>REVIEW</p>
              <h3>
                {sessionMistakes.length
                  ? 'Questions to revisit'
                  : 'Perfect paper'}
              </h3>
            </div>
            {sessionMistakes.length > 0 && (
              <button type="button" onClick={reviewMistakes}>
                Review in paper
              </button>
            )}
          </div>
          {sessionMistakes.length ? (
            <ol>
              {sessionMistakes.map((record) => (
                <li key={record.id}>
                  <div>
                    <b>Question {record.questionIndex + 1}</b>
                    <span>
                      {record.question?.questionText ||
                        'Question unavailable on this device.'}
                    </span>
                  </div>
                  <p>
                    Your answer: <strong>{record.selected || 'Skipped'}</strong>
                    {' · '}Correct answer:{' '}
                    <strong>{record.question?.answer || '—'}</strong>
                  </p>
                  <small>
                    {record.question?.topic || 'Uncategorised'} ·{' '}
                    {questionExplanation(record.question)}
                  </small>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mcq-notice">
              Excellent work — every submitted answer was correct.
            </p>
          )}
        </section>
      </section>
    );
  if (session && activeQuestion)
    return (
      <section className="economics-practice practice-session">
        <header className="economics-session-heading">
          <div>
            <p>IGCSE ECONOMICS 0455 · PAPER 1</p>
            <h2>{session.title}</h2>
            <span>
              Question {index + 1} of {session.ids.length}
              {session.timed
                ? ` · ${String(Math.floor(secondsLeft / 60000)).padStart(2, '0')}:${String(Math.floor(secondsLeft / 1000) % 60).padStart(2, '0')} remaining`
                : ''}
            </span>
          </div>
          <button type="button" className="quiet-button" onClick={finish}>
            {session.resultSaved
              ? 'Back to dashboard'
              : submitted
                ? 'Save session'
                : 'Submit session'}
          </button>
        </header>
        <div className="mcq-progress">
          <i
            style={{
              width: `${(Object.keys(answers).length / session.ids.length) * 100}%`,
            }}
          />
        </div>
        <div className="mcq-layout">
          <aside className="question-grid">
            {session.ids.map((id, itemIndex) => (
              <button
                key={id}
                type="button"
                className={`${itemIndex === index ? 'active' : ''} ${answers[id] ? 'answered' : ''} ${flags[id] ? 'flagged' : ''}`}
                onClick={() => setIndex(itemIndex)}
              >
                {itemIndex + 1}
              </button>
            ))}
          </aside>
          <article className="question-panel">
            <div className="question-meta">
              <span>
                {activeQuestion.topic} · {activeQuestion.year || 'Year unknown'}{' '}
                {activeQuestion.session} / {activeQuestion.variant}
              </span>
              <button
                type="button"
                className="quiet-button"
                onClick={openSource}
              >
                Open original page
              </button>
            </div>
            <h3>
              {activeQuestion.number}. {activeQuestion.questionText}
            </h3>
            {sourcePaper?.questionPdf && (
              <QuestionPagePreview
                file={sourcePaper.questionPdf}
                pageNumber={activeQuestion.sourcePage}
              />
            )}
            <div className="answer-options">
              {['A', 'B', 'C', 'D'].map((choice) => (
                <button
                  type="button"
                  key={choice}
                  className={`${answers[activeQuestion.id] === choice ? 'chosen' : ''} ${submitted || !session.timed ? (answers[activeQuestion.id] === choice && choice === activeQuestion.answer ? 'correct' : answers[activeQuestion.id] === choice ? 'incorrect' : '') : ''}`}
                  onClick={() => answer(choice)}
                >
                  <b>{choice}</b>
                  <span>{activeQuestion.options[choice]}</span>
                </button>
              ))}
            </div>
            {(!session.timed || submitted) && answers[activeQuestion.id] && (
              <aside
                className={`answer-feedback ${answers[activeQuestion.id] === activeQuestion.answer ? 'correct' : 'incorrect'}`}
              >
                <b>
                  {answers[activeQuestion.id] === activeQuestion.answer
                    ? 'Correct'
                    : `Correct answer: ${activeQuestion.answer}`}
                </b>
                <p>{questionExplanation(activeQuestion)}</p>
                <small>
                  Answer key: imported from the paired mark-scheme PDF.
                  Explanation: app guidance, not an official examiner
                  explanation.
                </small>
              </aside>
            )}
            <div className="question-controls">
              <button
                type="button"
                className="quiet-button"
                disabled={!index}
                onClick={() => setIndex((value) => value - 1)}
              >
                Previous
              </button>
              <button
                type="button"
                className={
                  flags[activeQuestion.id] ? 'selected-tool' : 'quiet-button'
                }
                onClick={() =>
                  setFlags((current) => ({
                    ...current,
                    [activeQuestion.id]: !current[activeQuestion.id],
                  }))
                }
              >
                Flag for review
              </button>
              <button
                type="button"
                className="quiet-button"
                onClick={() =>
                  setIndex((value) =>
                    Math.min(session.ids.length - 1, value + 1)
                  )
                }
              >
                Skip / next
              </button>
            </div>
          </article>
        </div>
        {submitted && (
          <section className="session-summary">
            <h3>Session marked</h3>
            <p>
              {
                session.ids.filter(
                  (id) => answers[id] === questionMap.get(id)?.answer
                ).length
              }
              /{session.ids.length} correct. Use the navigation grid to review
              every answer, then save.
            </p>
          </section>
        )}
      </section>
    );
  return (
    <section className="economics-practice">
      <header className="economics-session-heading">
        <div>
          <p>IGCSE ECONOMICS 0455 · PAPER 1</p>
          <h2>Multiple-choice practice</h2>
          <span>
            Validated question-and-answer pairs only. Imported papers stay on
            this device.
          </span>
        </div>
        {onResetProgress && (
          <button
            type="button"
            className="quiet-button economics-reset-button"
            onClick={onResetProgress}
          >
            Reset quiz progress
          </button>
        )}
      </header>
      <div className="economics-dashboard">
        <article>
          <span>Overall accuracy</span>
          <strong>
            {totals.count
              ? `${Math.round((totals.correct / totals.count) * 100)}%`
              : '—'}
          </strong>
          <small>
            {totals.correct}/{totals.count} answered
          </small>
        </article>
        <article>
          <span>Average speed</span>
          <strong>
            {totals.count
              ? `${Math.round(totals.ms / totals.count / 1000)}s`
              : '—'}
          </strong>
          <small>per answered question</small>
        </article>
        <article>
          <span>Mistakes to revisit</span>
          <strong>
            {totals.skipped +
              progress.attempts.filter(
                (attempt) => !attempt.correct && !attempt.skipped
              ).length}
          </strong>
          <small>incorrect or skipped</small>
        </article>
        <article>
          <span>A* readiness</span>
          <strong>
            {totals.count >= 30 && totals.correct / totals.count >= 0.8
              ? 'On track'
              : 'Build evidence'}
          </strong>
          <small>based on your imported practice</small>
        </article>
      </div>
      <div className="economics-grid">
        <section className="quest9-card mcq-setup">
          <h2>Start practice</h2>
          <label>
            Mode
            <select
              value={mode}
              onChange={(event) => setMode(event.target.value)}
            >
              {MODES.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {mode !== 'paper' && (
            <label>
              Topic
              <select
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
              >
                {topics.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          )}
          {mode === 'paper' && (
            <label>
              Past paper
              <select
                value={paperId}
                onChange={(event) => setPaperId(event.target.value)}
              >
                <option value="">Choose a locally imported paper</option>
                {papers.map((paper) => (
                  <option value={paper.id} key={paper.id}>
                    {paper.year || 'Unknown year'} {paper.session}{' '}
                    {paper.variant} · {paper.count} validated questions
                  </option>
                ))}
              </select>
            </label>
          )}
          {!['paper', 'exam', 'mistakes'].includes(mode) && (
            <label>
              Questions
              <input
                type="number"
                min="1"
                max="30"
                value={count}
                onChange={(event) => setCount(event.target.value)}
              />
            </label>
          )}
          <button type="button" onClick={begin}>
            Start {MODES.find(([id]) => id === mode)?.[1]}
          </button>
          <small>
            Timed exam mode follows 30 questions in 45 minutes when at least 30
            validated questions are available.
          </small>
        </section>
        <section className="quest9-card mcq-import">
          <h2>Import authorised PDFs</h2>
          <p>
            Upload one text-selectable Paper 1 PDF and its matching official
            mark scheme. The importer accepts a question only when it finds four
            options and one paired A–D key.
          </p>
          <div className="two-inputs">
            <label>
              Year
              <input
                value={importDraft.year}
                inputMode="numeric"
                placeholder="e.g. 2024"
                onChange={(event) =>
                  setImportDraft({ ...importDraft, year: event.target.value })
                }
              />
            </label>
            <label>
              Session
              <select
                value={importDraft.session}
                onChange={(event) =>
                  setImportDraft({
                    ...importDraft,
                    session: event.target.value,
                  })
                }
              >
                <option>May/June</option>
                <option>Oct/Nov</option>
                <option>Feb/March</option>
              </select>
            </label>
            <label>
              Variant
              <input
                value={importDraft.variant}
                placeholder="e.g. 11"
                onChange={(event) =>
                  setImportDraft({
                    ...importDraft,
                    variant: event.target.value,
                  })
                }
              />
            </label>
            <label>
              Topic
              <select
                value={importDraft.topic}
                onChange={(event) =>
                  setImportDraft({ ...importDraft, topic: event.target.value })
                }
              >
                {[
                  'Uncategorised',
                  'The basic economic problem',
                  'The allocation of resources',
                  'Microeconomic decision makers',
                  'Government and the macroeconomy',
                  'Economic development',
                ].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="file-input">
            Question paper PDF
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(event) =>
                setQuestionPdf(event.target.files?.[0] || null)
              }
            />
          </label>
          <label className="file-input">
            Matching mark-scheme PDF
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(event) => setMarkPdf(event.target.files?.[0] || null)}
            />
          </label>
          <button type="button" disabled={importing} onClick={importPapers}>
            {importing ? 'Validating import…' : 'Import and validate'}
          </button>
          <small>
            PMT and Cambridge material is not downloaded or cached by this app.
            Only upload material you are permitted to use. Scanned PDFs require
            text recognition before import.
          </small>
          {notice && <p className="mcq-notice">{notice}</p>}
        </section>
      </div>
      <section className="quest9-card topic-performance">
        <h2>Topic mastery and revision recommendations</h2>
        {byTopic.length ? (
          byTopic.map((item) => (
            <div key={item.topic}>
              <span>{item.topic}</span>
              <i>
                <b style={{ width: `${item.accuracy}%` }} />
              </i>
              <em>
                {item.count
                  ? `${item.accuracy}% · ${item.count} attempts`
                  : 'No evidence yet'}
              </em>
            </div>
          ))
        ) : (
          <p>
            Import a paper, then complete questions to reveal topic-specific
            strengths and weaknesses.
          </p>
        )}
        {byTopic.length > 0 && (
          <small>
            Prioritise {byTopic[0].topic} next; it currently has the lowest
            recorded accuracy.
          </small>
        )}
      </section>
    </section>
  );
}
