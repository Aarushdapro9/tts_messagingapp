import React, { useEffect, useMemo, useState } from 'react';
import {
  getScienceCalculation,
  getScienceContent,
  getSmartSciencePlan,
} from '../apis/quest9';

const now = () => new Date().toISOString();
const awardLabel = (award) =>
  award === 'extension' ? 'Triple extension' : 'Core';
const sourceText = (references = []) =>
  references
    .map(
      (item) =>
        `${item.file.replace(' Concept Booklet 131.pdf', '')}, p. ${Array.isArray(item.pages) ? item.pages.join('–') : item.pages}`
    )
    .join(' · ');
const emptyProgress = () => ({
  version: 3,
  flashcards: {},
  attempts: [],
  sessions: [],
  blurts: [],
  diagramAttempts: [],
  calculationAttempts: [],
  activeMock: null,
  activeMockUpdatedAt: '',
  preferences: { award: 'double', extensionOnly: false },
});

function OriginalDiagram({ subject, title }) {
  if (subject === 'Biology')
    return (
      <svg
        className="science-diagram"
        viewBox="0 0 320 160"
        role="img"
        aria-label={`Original ${title} revision diagram`}
      >
        <rect
          x="42"
          y="18"
          width="235"
          height="112"
          rx="28"
          fill="#2f6062"
          stroke="#83d7c2"
          strokeWidth="4"
        />
        <circle cx="160" cy="75" r="29" fill="#876ce0" />
        <circle cx="94" cy="63" r="12" fill="#c6f0e2" />
        <ellipse cx="223" cy="90" rx="25" ry="12" fill="#e8bd69" />
        <path d="M55 128H265" stroke="#dceeff" strokeWidth="3" />
        <text x="160" y="151" textAnchor="middle">
          Original biological model
        </text>
      </svg>
    );
  if (subject === 'Chemistry')
    return (
      <svg
        className="science-diagram"
        viewBox="0 0 320 160"
        role="img"
        aria-label={`Original ${title} revision diagram`}
      >
        <circle cx="80" cy="67" r="25" fill="#7d65dc" />
        <circle cx="160" cy="67" r="25" fill="#5fcba6" />
        <circle cx="240" cy="67" r="25" fill="#e3ac62" />
        <path d="M106 67H133M187 67H214" stroke="#edf5ff" strokeWidth="5" />
        <text x="160" y="130" textAnchor="middle">
          Original particle / bonding model
        </text>
      </svg>
    );
  return (
    <svg
      className="science-diagram"
      viewBox="0 0 320 160"
      role="img"
      aria-label={`Original ${title} revision diagram`}
    >
      <path d="M48 125H287M48 125V20" stroke="#d7e5fa" strokeWidth="4" />
      <path
        d="M58 111L113 91L168 56L222 56L278 28"
        fill="none"
        stroke="#5dcba6"
        strokeWidth="6"
      />
      <circle cx="113" cy="91" r="5" fill="#fff" />
      <circle cx="168" cy="56" r="5" fill="#fff" />
      <text x="160" y="151" textAnchor="middle">
        Original science graph model
      </text>
    </svg>
  );
}

function TopicPage({ topic, onBack }) {
  return (
    <section className="science-detail">
      <button className="quiet-button" onClick={onBack}>
        ← Back to topics
      </button>
      <div className="science-detail-header">
        <div>
          <p>
            {topic.subject.toUpperCase()} · {awardLabel(topic.award)}
          </p>
          <h2>{topic.title}</h2>
          <span>{topic.overview}</span>
        </div>
        <OriginalDiagram subject={topic.subject} title={topic.title} />
      </div>
      <div className="science-detail-grid">
        <article>
          <h3>Quick revision</h3>
          {topic.definitions.map(([term, definition]) => (
            <div className="science-definition" key={term}>
              <b>{term}</b>
              <span>{definition}</span>
            </div>
          ))}
        </article>
        <article>
          <h3>Deep understanding</h3>
          {topic.sections.map(([heading, body]) => (
            <div className="science-section" key={heading}>
              <b>{heading}</b>
              <p>{body}</p>
            </div>
          ))}
        </article>
        <article>
          <h3>Practical thinking</h3>
          <p>{topic.practical}</p>
          <h3>Common exam trap</h3>
          {topic.mistakes.map((mistake) => (
            <p className="science-warning" key={mistake}>
              {mistake}
            </p>
          ))}
        </article>
      </div>
      {topic.formulae?.length > 0 && (
        <article className="science-formulae">
          <h3>Relevant equations</h3>
          {topic.formulae.map((formula) => (
            <code key={formula}>{formula}</code>
          ))}
        </article>
      )}
      <small className="science-source">
        Private booklet reference: {sourceText(topic.references)}. This is
        original Quest 9 study material, not an official question paper.
      </small>
    </section>
  );
}

function Practice({ questions, progress, persist }) {
  const [mode, setMode] = useState('mixed');
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [confidence, setConfidence] = useState('');
  const [startAt, setStartAt] = useState(0);
  const [results, setResults] = useState([]);
  const available = useMemo(() => {
    if (mode === 'mistakes') {
      const failed = new Set(
        progress.attempts
          .filter((item) => !item.correct && !item.skipped)
          .map((item) => item.questionId)
      );
      return questions.filter((item) => failed.has(item.id));
    }
    if (mode === 'weak') {
      const scores = {};
      progress.attempts.forEach((item) => {
        scores[item.topicId] ||= [];
        scores[item.topicId].push(item.correct);
      });
      const weak = new Set(
        Object.entries(scores)
          .filter(
            ([, score]) => score.filter(Boolean).length / score.length < 0.6
          )
          .map(([id]) => id)
      );
      return weak.size
        ? questions.filter((item) => weak.has(item.topicId))
        : questions;
    }
    return questions;
  }, [mode, progress.attempts, questions]);
  const question = available[index];
  const submit = async () => {
    const correct =
      question.type === 'mcq'
        ? answer === question.answer
        : answer === 'correct';
    const attempt = {
      id: `science-attempt:${Date.now()}:${question.id}`,
      questionId: question.id,
      topicId: question.topicId,
      subject: question.subject,
      mode,
      correct,
      skipped: !answer,
      elapsedMs: Math.max(0, Date.now() - startAt),
      completedAt: now(),
      manualMark:
        question.type === 'written' ? (correct ? question.marks : 0) : null,
      confidence,
    };
    const next = [...results, attempt];
    setResults(next);
    if (index + 1 < available.length) {
      setIndex(index + 1);
      setAnswer('');
      setRevealed(false);
      setConfidence('');
      return;
    }
    const session = {
      id: `science-session:${Date.now()}`,
      mode,
      subject: 'Mixed science',
      total: next.length,
      correct: next.filter((item) => item.correct).length,
      skipped: next.filter((item) => item.skipped).length,
      durationMs: Math.max(0, Date.now() - startAt),
      completedAt: now(),
      timed: false,
    };
    await persist({
      ...progress,
      attempts: [...progress.attempts, ...next],
      sessions: [...progress.sessions, session],
    });
    setActive(false);
    setResults([]);
    setIndex(0);
  };
  if (!active)
    return (
      <section className="science-practice-setup">
        <h3>Exam-style practice</h3>
        <p>
          Questions are original Quest 9 practice—not official Edexcel questions
          or mark schemes. Select confidence when useful so high-confidence
          mistakes can be revisited.
        </p>
        <label>
          Practice mode
          <select
            value={mode}
            onChange={(event) => setMode(event.target.value)}
          >
            <option value="mixed">Interleaved mixed practice</option>
            <option value="weak">Weakness practice</option>
            <option value="mistakes">Mistake recovery</option>
          </select>
        </label>
        <button
          className="science-primary"
          disabled={!available.length}
          onClick={() => {
            setActive(true);
            setStartAt(Date.now());
          }}
        >
          Start {available.length}-question set
        </button>
        {!available.length && (
          <p className="science-warning">
            No matching questions yet. Complete mixed practice first.
          </p>
        )}
      </section>
    );
  if (!question) return null;
  const correct =
    question.type === 'mcq' ? answer === question.answer : answer === 'correct';
  return (
    <section className="science-question">
      <div className="science-question-meta">
        <span>
          {mode} · {index + 1} / {available.length}
        </span>
        <span>
          {question.marks} mark{question.marks === 1 ? '' : 's'}
        </span>
      </div>
      <h3>{question.prompt}</h3>
      {question.type === 'mcq' ? (
        <div className="science-options">
          {question.options.map((option, i) => {
            const letter = 'ABCD'[i];
            const className = revealed
              ? letter === question.answer
                ? 'correct'
                : letter === answer
                  ? 'incorrect'
                  : ''
              : letter === answer
                ? 'chosen'
                : '';
            return (
              <button
                key={letter}
                className={className}
                disabled={revealed}
                onClick={() => {
                  setAnswer(letter);
                  setRevealed(true);
                }}
              >
                <b>{letter}</b>
                {option}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="science-written">
          {!revealed ? (
            <button
              className="science-primary"
              onClick={() => setRevealed(true)}
            >
              Reveal marking points after writing your answer
            </button>
          ) : (
            <>
              <div className="science-mark-scheme">
                <b>Suggested marking points</b>
                <p>{question.explanation}</p>
                <ul>
                  {question.markingPoints.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
              <div className="science-self-mark">
                <button onClick={() => setAnswer('correct')}>
                  I met the marking points
                </button>
                <button onClick={() => setAnswer('incorrect')}>
                  I need targeted revision
                </button>
              </div>
            </>
          )}
        </div>
      )}
      {revealed && question.type === 'mcq' && (
        <div
          className={`science-feedback ${correct ? 'correct' : 'incorrect'}`}
        >
          <b>{correct ? 'Correct' : `Correct answer: ${question.answer}`}</b>
          <p>{question.explanation}</p>
        </div>
      )}
      <label className="science-confidence">
        Confidence (optional)
        <select
          value={confidence}
          onChange={(event) => setConfidence(event.target.value)}
        >
          <option value="">Not recorded</option>
          <option>Guessing</option>
          <option>Unsure</option>
          <option>Fairly confident</option>
          <option>Very confident</option>
        </select>
      </label>
      <button
        className="science-primary"
        disabled={!revealed || (question.type === 'written' && !answer)}
        onClick={submit}
      >
        {index + 1 === available.length
          ? 'Finish and sync'
          : 'Save and continue'}
      </button>
    </section>
  );
}

function Tracker({ requirements, progress }) {
  const statuses = requirements.map((requirement) => {
    const topicWord = requirement.topic.split(' ')[0].toLowerCase();
    const attempts = progress.attempts.filter(
      (item) =>
        item.subject === requirement.subject &&
        item.topicId?.includes(
          requirement.subject === 'Physics'
            ? 'physics'
            : requirement.subject === 'Chemistry'
              ? 'chem'
              : 'bio'
        )
    );
    const correct = attempts.filter((item) => item.correct).length;
    const accuracy = attempts.length ? correct / attempts.length : null;
    let label = 'Not started';
    if (attempts.length && accuracy < 0.5) label = 'Review required';
    else if (attempts.length < 3)
      label = attempts.length ? 'Learning' : 'Not started';
    else if (accuracy < 0.75) label = 'Needs practice';
    else label = attempts.length >= 6 ? 'Confident' : 'Developing';
    return {
      requirement,
      label,
      attempts: attempts.length,
      correct,
      reason: attempts.length
        ? `${correct}/${attempts.length} relevant attempts recorded; topic-level evidence is still developing.`
        : `No practice evidence recorded for ${topicWord}.`,
    };
  });
  return (
    <section className="science-tracker">
      <h3>Specification evidence tracker</h3>
      <p>
        Booklet-aligned checkpoints—not a claim of verified official
        specification coverage. Notes alone never produce mastery.
      </p>
      {statuses.map(({ requirement, label, attempts, reason }) => (
        <article key={requirement.id}>
          <div>
            <span>
              {requirement.subject} · {awardLabel(requirement.award)}
            </span>
            <h4>{requirement.topic}</h4>
            <p>{requirement.statement}</p>
            <small>
              {requirement.mappingStatus} · {sourceText(requirement.references)}
            </small>
          </div>
          <aside>
            <b
              className={`science-status ${label.toLowerCase().replaceAll(' ', '-')}`}
            >
              {label}
            </b>
            <small>
              {attempts} relevant attempts · {reason}
            </small>
          </aside>
        </article>
      ))}
    </section>
  );
}

function Calculations({ templates, progress, persist }) {
  const [drill, setDrill] = useState(null);
  const [answer, setAnswer] = useState('');
  const [errorType, setErrorType] = useState('');
  const [feedback, setFeedback] = useState(null);
  const start = async (item) => {
    try {
      const data = await getScienceCalculation(item.id, Date.now() % 9_999);
      setDrill(data.calculation);
      setAnswer('');
      setErrorType('');
      setFeedback(null);
    } catch {
      setFeedback({ error: 'Could not load this calculation. Please retry.' });
    }
  };
  const check = async () => {
    const numerical = Number(answer);
    const correct =
      Number.isFinite(numerical) &&
      Math.abs(numerical - drill.value) <=
        Math.max(0.01, Math.abs(drill.value) * 0.015);
    setFeedback({ correct });
    await persist({
      ...progress,
      calculationAttempts: [
        ...progress.calculationAttempts,
        {
          id: `science-calculation:${Date.now()}`,
          templateId: drill.id,
          correct,
          errorCategory: correct ? '' : errorType,
          completedAt: now(),
        },
      ],
    });
  };
  if (drill)
    return (
      <section className="science-calculation">
        <button className="quiet-button" onClick={() => setDrill(null)}>
          ← All calculation drills
        </button>
        <span>
          {drill.subject} · {drill.label}
        </span>
        <h3>{drill.prompt}</h3>
        <label>
          Numerical answer{' '}
          <input
            inputMode="decimal"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            placeholder={`Answer in ${drill.unit}`}
          />
        </label>
        {!feedback?.correct && (
          <label>
            If this is wrong, identify the cause
            <select
              value={errorType}
              onChange={(event) => setErrorType(event.target.value)}
            >
              <option value="">Not sure</option>
              <option value="formula">Formula</option>
              <option value="rearrangement">Rearrangement</option>
              <option value="substitution">Substitution</option>
              <option value="arithmetic">Arithmetic</option>
              <option value="unit">Unit conversion</option>
              <option value="rounding">Rounding</option>
            </select>
          </label>
        )}
        <button
          className="science-primary"
          disabled={
            !answer.trim() ||
            Boolean(feedback?.correct || feedback?.correct === false)
          }
          onClick={check}
        >
          Check calculation
        </button>
        {feedback &&
          (feedback.error ? (
            <p className="science-warning">{feedback.error}</p>
          ) : (
            <div
              className={`science-feedback ${feedback.correct ? 'correct' : 'incorrect'}`}
            >
              <b>
                {feedback.correct
                  ? 'Correct'
                  : `Answer: ${drill.value} ${drill.unit}`}
              </b>
              <ol>
                {drill.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <button className="science-primary" onClick={() => start(drill)}>
                New values
              </button>
            </div>
          ))}
      </section>
    );
  return (
    <section className="science-calculation-grid">
      {templates.map((item) => (
        <article key={item.id}>
          <span>
            {item.subject} · {awardLabel(item.award)}
          </span>
          <h3>{item.label}</h3>
          <p>
            Original, validated numeric values. Results are saved only once you
            check an answer.
          </p>
          <button className="science-primary" onClick={() => start(item)}>
            Start drill
          </button>
        </article>
      ))}
    </section>
  );
}

function DiagramLab({ diagrams, progress, persist }) {
  const [id, setId] = useState(diagrams[0]?.id || '');
  const [answers, setAnswers] = useState({});
  const [checked, setChecked] = useState(false);
  const diagram = diagrams.find((item) => item.id === id) || diagrams[0];
  useEffect(() => {
    setAnswers({});
    setChecked(false);
  }, [id]);
  if (!diagram)
    return (
      <section className="science-empty">
        No diagrams match this award selection.
      </section>
    );
  const labels = [...diagram.labels].sort();
  const score = diagram.labels.filter(
    (label, index) => answers[index] === label
  ).length;
  const check = async () => {
    setChecked(true);
    await persist({
      ...progress,
      diagramAttempts: [
        ...progress.diagramAttempts,
        {
          id: `science-diagram:${Date.now()}`,
          diagramId: diagram.id,
          correct: score,
          total: diagram.labels.length,
          completedAt: now(),
        },
      ],
    });
  };
  return (
    <section className="science-diagram-lab">
      <div className="science-diagram-picker">
        {diagrams.map((item) => (
          <button
            className={item.id === diagram.id ? 'active' : ''}
            key={item.id}
            onClick={() => setId(item.id)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <OriginalDiagram subject={diagram.subject} title={diagram.title} />
      <p>
        Tap-to-select labelling is available on touch devices; each label is
        assessed independently for partial credit.
      </p>
      <div className="science-label-slots">
        {diagram.labels.map((label, index) => (
          <label key={label}>
            Feature {index + 1}
            <select
              disabled={checked}
              value={answers[index] || ''}
              onChange={(event) =>
                setAnswers({ ...answers, [index]: event.target.value })
              }
            >
              <option value="">Choose label</option>
              {labels.map((choice) => (
                <option key={choice}>{choice}</option>
              ))}
            </select>
            {checked && (
              <small className={answers[index] === label ? 'right' : 'wrong'}>
                {answers[index] === label ? 'Correct' : `Correct: ${label}`}
              </small>
            )}
          </label>
        ))}
      </div>
      <button
        className="science-primary"
        disabled={
          checked || Object.keys(answers).length !== diagram.labels.length
        }
        onClick={check}
      >
        Check labels
      </button>
      <small className="science-source">{sourceText(diagram.references)}</small>
    </section>
  );
}

function Blurt({ topics, progress, persist }) {
  const [topicId, setTopicId] = useState(topics[0]?.id || '');
  const [writing, setWriting] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [missed, setMissed] = useState([]);
  const topic = topics.find((item) => item.id === topicId) || topics[0];
  if (!topic) return null;
  const save = async () => {
    await persist({
      ...progress,
      blurts: [
        ...progress.blurts,
        {
          id: `science-blurt:${Date.now()}`,
          topicId,
          missed,
          completedAt: now(),
        },
      ],
    });
    setWriting('');
    setRevealed(false);
    setMissed([]);
  };
  const prompts = [
    ...topic.definitions.map(([term]) => term),
    ...topic.sections.map(([title]) => title),
  ];
  return (
    <section className="science-blurt">
      <h3>Blurting: {topic.title}</h3>
      <label>
        Topic
        <select
          value={topicId}
          onChange={(event) => {
            setTopicId(event.target.value);
            setWriting('');
            setRevealed(false);
            setMissed([]);
          }}
        >
          {topics.map((item) => (
            <option key={item.id} value={item.id}>
              {item.subject}: {item.title}
            </option>
          ))}
        </select>
      </label>
      <p>
        Write from memory first. This draft remains on this device until you
        choose to save a short missed-concept record.
      </p>
      <textarea
        value={writing}
        onChange={(event) => setWriting(event.target.value)}
        placeholder="Write everything you can recall: processes, definitions, equations, practical precautions…"
      />
      {!revealed ? (
        <button className="science-primary" onClick={() => setRevealed(true)}>
          Reveal checklist
        </button>
      ) : (
        <>
          <div className="science-mark-scheme">
            <b>Essential concept checklist</b>
            {prompts.map((prompt) => (
              <label className="science-check" key={prompt}>
                <input
                  type="checkbox"
                  checked={!missed.includes(prompt)}
                  onChange={(event) =>
                    setMissed(
                      event.target.checked
                        ? missed.filter((item) => item !== prompt)
                        : [...missed, prompt]
                    )
                  }
                />{' '}
                I recalled: {prompt}
              </label>
            ))}
          </div>
          <button className="science-primary" onClick={save}>
            Save reflection and target misses
          </button>
        </>
      )}
    </section>
  );
}

function GraphLab({ datasets }) {
  const [id, setId] = useState(datasets[0]?.id || '');
  const dataset = datasets.find((item) => item.id === id) || datasets[0];
  if (!dataset)
    return (
      <section className="science-empty">
        No graph activities match this award selection.
      </section>
    );
  const width = 420;
  const height = 230;
  const xs = dataset.data.map(([x]) => x);
  const ys = dataset.data.map(([, y]) => y);
  const maxX = Math.max(...xs) || 1;
  const maxY = Math.max(...ys) || 1;
  const points = dataset.data
    .map(([x, y]) => `${42 + (x / maxX) * 348},${190 - (y / maxY) * 140}`)
    .join(' ');
  return (
    <section className="science-graph-lab">
      <div className="science-diagram-picker">
        {datasets.map((item) => (
          <button
            key={item.id}
            className={item.id === dataset.id ? 'active' : ''}
            onClick={() => setId(item.id)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <h3>{dataset.title}</h3>
      <svg
        className="science-data-graph"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${dataset.title} original data graph`}
      >
        <path
          d="M42 18V190H402"
          stroke="currentColor"
          fill="none"
          strokeWidth="2"
        />
        <polyline
          points={points}
          stroke="#54caa7"
          fill="none"
          strokeWidth="4"
        />
        {dataset.data.map(([x, y]) => (
          <circle
            key={`${x}:${y}`}
            cx={42 + (x / maxX) * 348}
            cy={190 - (y / maxY) * 140}
            r="5"
            fill="#e9bf68"
          />
        ))}
        <text x="220" y="224" textAnchor="middle">
          {dataset.axes.x}
        </text>
        <text x="18" y="110" textAnchor="middle" transform="rotate(-90 18 110)">
          {dataset.axes.y}
        </text>
      </svg>
      <p>{dataset.prompt}</p>
      <details>
        <summary>Worked explanation and marking points</summary>
        <p>{dataset.workedExplanation}</p>
        <ul>
          {dataset.markingPoints.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </details>
      <small className="science-source">{sourceText(dataset.references)}</small>
    </section>
  );
}

function MockSimulator({ questions, blueprints, progress, persist }) {
  const [blueprintId, setBlueprintId] = useState(blueprints[0]?.id || '');
  const [tick, setTick] = useState(Date.now());
  const active = progress.activeMock;
  const blueprint =
    blueprints.find(
      (item) => item.id === (active?.blueprintId || blueprintId)
    ) || blueprints[0];
  const selected =
    active?.questionIds
      .map((id) => questions.find((item) => item.id === id))
      .filter(Boolean) || [];
  useEffect(() => {
    if (!active) return undefined;
    const timer = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active]);
  // `active` is intentionally represented by its stable fields below: including
  // the whole object would recreate the deadline timer after every autosave.
  useEffect(() => {
    if (!active || active.reviewing || !blueprint?.durationMinutes)
      return undefined;
    const milliseconds =
      new Date(active.startedAt).getTime() +
      blueprint.durationMinutes * 60_000 -
      Date.now();
    const submitAtExpiry = () => {
      const savedAt = now();
      void persist({
        ...progress,
        activeMock: {
          ...active,
          reviewing: true,
          submittedAt: savedAt,
          savedAt,
        },
        activeMockUpdatedAt: savedAt,
      });
    };
    if (milliseconds <= 0) {
      submitAtExpiry();
      return undefined;
    }
    const timeout = setTimeout(submitAtExpiry, milliseconds);
    return () => clearTimeout(timeout);
    // The active mock fields above are deliberately listed individually so an
    // autosave cannot reset the deadline timer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    active?.id,
    active?.reviewing,
    active?.startedAt,
    blueprint?.durationMinutes,
    persist,
    progress,
  ]);
  if (!blueprint)
    return (
      <section className="science-empty">
        No mock blueprint matches this award selection.
      </section>
    );
  const start = async () => {
    const seen = new Set(
      (progress.attempts || []).map((item) => item.questionId)
    );
    const formats = new Set(blueprint.formats || []);
    const ordered = Object.entries(blueprint.subjectMix).flatMap(
      ([subject, amount]) =>
        questions
          .filter(
            (item) =>
              item.subject === subject &&
              (!formats.size || formats.has(item.format))
          )
          .sort(
            (left, right) =>
              Number(seen.has(left.id)) - Number(seen.has(right.id)) ||
              left.id.localeCompare(right.id)
          )
          .slice(0, amount)
    );
    const questionIds = ordered
      .slice(0, blueprint.questionCount)
      .map((item) => item.id);
    const startedAt = now();
    if (questionIds.length !== blueprint.questionCount) return;
    await persist({
      ...progress,
      activeMock: {
        id: `science-mock:${Date.now()}`,
        blueprintId: blueprint.id,
        questionIds,
        answers: {},
        manualMarks: {},
        flags: [],
        index: 0,
        startedAt,
        savedAt: startedAt,
      },
      activeMockUpdatedAt: startedAt,
    });
  };
  if (!active)
    return (
      <section className="science-practice-setup">
        <h3>Timed multi-topic mocks</h3>
        <p>
          Mocks use validated original Quest 9 questions. They are not
          represented as official paper formats. Questions autosave to your
          private synced progress while you work.
        </p>
        <label>
          Mock
          <select
            value={blueprintId}
            onChange={(event) => setBlueprintId(event.target.value)}
          >
            {blueprints.map((item) => (
              <option value={item.id} key={item.id}>
                {item.title} · {item.questionCount} questions ·{' '}
                {item.durationMinutes} min
              </option>
            ))}
          </select>
        </label>
        <p>
          {blueprint.subjectMix &&
            Object.entries(blueprint.subjectMix)
              .map(([subject, count]) => `${subject}: ${count}`)
              .join(' · ')}
        </p>
        <button className="science-primary" onClick={start}>
          Start timed mock
        </button>
      </section>
    );
  const index = Math.min(active.index, Math.max(0, selected.length - 1));
  const question = selected[index];
  const elapsedSeconds = Math.max(
    0,
    Math.floor((tick - new Date(active.startedAt).getTime()) / 1000)
  );
  const remaining = Math.max(
    0,
    blueprint.durationMinutes * 60 - elapsedSeconds
  );
  const update = async (patch) => {
    const savedAt = now();
    return persist({
      ...progress,
      activeMock: { ...active, ...patch, savedAt },
      activeMockUpdatedAt: savedAt,
    });
  };
  const finish = async () => {
    const attempts = selected.map((item) => {
      const answer = active.answers?.[item.id] || '';
      const manualMark =
        item.type === 'mcq' ? null : active.manualMarks?.[item.id] || '';
      const correct =
        item.type === 'mcq' ? answer === item.answer : manualMark === 'correct';
      return {
        id: `science-attempt:${active.id}:${item.id}`,
        questionId: item.id,
        topicId: item.topicId,
        subject: item.subject,
        mode: 'timed-mock',
        correct,
        skipped: !answer && !manualMark,
        elapsedMs: Math.round(
          (Date.now() - new Date(active.startedAt).getTime()) /
            Math.max(1, selected.length)
        ),
        completedAt: now(),
        manualMark,
        confidence: '',
      };
    });
    const correct = attempts.filter((item) => item.correct).length;
    const session = {
      id: `science-session:${active.id}`,
      mode: 'timed-mock',
      subject: blueprint.title,
      total: attempts.length,
      correct,
      skipped: attempts.filter((item) => item.skipped).length,
      durationMs: Math.max(
        0,
        Date.now() - new Date(active.startedAt).getTime()
      ),
      completedAt: now(),
      timed: true,
    };
    await persist({
      ...progress,
      activeMock: null,
      activeMockUpdatedAt: now(),
      attempts: [...progress.attempts, ...attempts],
      sessions: [...progress.sessions, session],
    });
  };
  if (!question)
    return (
      <section className="science-empty">
        This saved mock no longer has matching questions. Start a new mock.
      </section>
    );
  const answer = active.answers?.[question.id] || '';
  const shownMinutes = String(Math.floor(remaining / 60)).padStart(2, '0');
  const shownSeconds = String(remaining % 60).padStart(2, '0');
  if (question.type === 'mcq' && active.reviewing) {
    const reviewReady = selected
      .filter((item) => item.type !== 'mcq')
      .every((item) =>
        ['correct', 'incorrect'].includes(active.manualMarks?.[item.id])
      );
    return (
      <section className="science-question science-mock">
        <div className="science-question-meta">
          <span>
            {blueprint.title} · {index + 1}/{selected.length}
          </span>
          <b>Review and self-mark</b>
        </div>
        <div className="science-question-nav">
          {selected.map((item, itemIndex) => (
            <button
              key={item.id}
              className={`${itemIndex === index ? 'active' : ''} ${active.flags?.includes(item.id) ? 'flagged' : ''}`}
              onClick={() => update({ index: itemIndex })}
            >
              {itemIndex + 1}
            </button>
          ))}
        </div>
        <h3>{question.prompt}</h3>
        <div className="science-mark-scheme">
          <b>Correct answer: {question.answer}</b>
          <p>{question.explanation}</p>
        </div>
        <div className="science-mock-actions">
          <button
            onClick={() =>
              update({
                flags: active.flags?.includes(question.id)
                  ? active.flags.filter((id) => id !== question.id)
                  : [...(active.flags || []), question.id],
              })
            }
          >
            {active.flags?.includes(question.id)
              ? 'Remove flag'
              : 'Flag for review'}
          </button>
          <button
            disabled={index === 0}
            onClick={() => update({ index: index - 1 })}
          >
            Previous
          </button>
          <button
            disabled={index === selected.length - 1}
            onClick={() => update({ index: index + 1 })}
          >
            Next
          </button>
          <button
            className="science-primary"
            disabled={!reviewReady}
            onClick={finish}
          >
            Save marked mock
          </button>
        </div>
      </section>
    );
  }
  // Written questions are self-marked after submission; they are never marked
  // automatically from a free-text response.
  if (question.type !== 'mcq') {
    const reviewed = Boolean(active.reviewing);
    const manual = active.manualMarks?.[question.id] || '';
    const reviewReady = selected
      .filter((item) => item.type !== 'mcq')
      .every((item) =>
        ['correct', 'incorrect'].includes(active.manualMarks?.[item.id])
      );
    return (
      <section className="science-question science-mock">
        <div className="science-question-meta">
          <span>
            {blueprint.title} · {index + 1}/{selected.length}
          </span>
          <b>
            {reviewed
              ? 'Review and self-mark'
              : `${shownMinutes}:${shownSeconds} remaining`}
          </b>
        </div>
        <div className="science-question-nav">
          {selected.map((item, itemIndex) => (
            <button
              key={item.id}
              className={itemIndex === index ? 'active' : ''}
              onClick={() => update({ index: itemIndex })}
            >
              {itemIndex + 1}
            </button>
          ))}
        </div>
        <h3>{question.prompt}</h3>
        {reviewed ? (
          <div className="science-mark-scheme">
            <b>Suggested marking points</b>
            <ul>
              {question.markingPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <button
              className={manual === 'correct' ? 'active' : ''}
              onClick={() =>
                update({
                  manualMarks: {
                    ...active.manualMarks,
                    [question.id]: 'correct',
                  },
                })
              }
            >
              Mark correct
            </button>
            <button
              className={manual === 'incorrect' ? 'active' : ''}
              onClick={() =>
                update({
                  manualMarks: {
                    ...active.manualMarks,
                    [question.id]: 'incorrect',
                  },
                })
              }
            >
              Mark needs work
            </button>
          </div>
        ) : (
          <textarea
            value={answer}
            onChange={(event) =>
              update({
                answers: {
                  ...active.answers,
                  [question.id]: event.target.value,
                },
              })
            }
            placeholder="Write your answer. It will be self-marked after you submit the mock."
          />
        )}
        <div className="science-mock-actions">
          <button
            disabled={index === 0}
            onClick={() => update({ index: index - 1 })}
          >
            Previous
          </button>
          <button
            disabled={index === selected.length - 1}
            onClick={() => update({ index: index + 1 })}
          >
            Next
          </button>
          {reviewed ? (
            <button
              className="science-primary"
              disabled={!reviewReady}
              onClick={finish}
            >
              Save marked mock
            </button>
          ) : (
            <button
              className="science-primary"
              onClick={() => update({ reviewing: true, submittedAt: now() })}
            >
              Submit and review
            </button>
          )}
        </div>
      </section>
    );
  }
  return (
    <section className="science-question science-mock">
      <div className="science-question-meta">
        <span>
          {blueprint.title} · {index + 1}/{selected.length}
        </span>
        <b>
          {shownMinutes}:{shownSeconds} remaining
        </b>
      </div>
      <div className="science-question-nav">
        {selected.map((item, itemIndex) => (
          <button
            key={item.id}
            className={`${itemIndex === index ? 'active' : ''} ${active.flags?.includes(item.id) ? 'flagged' : ''}`}
            onClick={() => update({ index: itemIndex })}
          >
            {itemIndex + 1}
          </button>
        ))}
      </div>
      <h3>{question.prompt}</h3>
      <div className="science-options">
        {question.options.map((option, optionIndex) => {
          const letter = 'ABCD'[optionIndex];
          return (
            <button
              key={letter}
              className={letter === answer ? 'chosen' : ''}
              onClick={() =>
                update({
                  answers: { ...active.answers, [question.id]: letter },
                })
              }
            >
              <b>{letter}</b>
              {option}
            </button>
          );
        })}
      </div>
      <div className="science-mock-actions">
        <button
          onClick={() =>
            update({
              flags: active.flags?.includes(question.id)
                ? active.flags.filter((id) => id !== question.id)
                : [...(active.flags || []), question.id],
            })
          }
        >
          {active.flags?.includes(question.id)
            ? 'Remove flag'
            : 'Flag for review'}
        </button>
        <button
          disabled={index === 0}
          onClick={() => update({ index: index - 1 })}
        >
          Previous
        </button>
        <button
          disabled={index === selected.length - 1}
          onClick={() => update({ index: index + 1 })}
        >
          Next
        </button>
        <button className="science-primary" onClick={finish}>
          Submit and mark mock
        </button>
      </div>
      <small>
        Autosaved{' '}
        {active.savedAt ? new Date(active.savedAt).toLocaleTimeString() : 'now'}{' '}
        · Unanswered questions are recorded as skipped.
      </small>
    </section>
  );
}

function SmartPlan({ award }) {
  const [minutes, setMinutes] = useState(30);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState('');
  const load = async () => {
    try {
      const data = await getSmartSciencePlan(minutes, award);
      setPlan(data.plan);
      setError('');
    } catch {
      setError(
        'Could not create your evidence-based plan. Try again when connected.'
      );
    }
  };
  return (
    <section className="science-smart">
      <h3>Start Smart Revision</h3>
      <p>
        Builds a short evidence-based science session. It does not write into
        your timetable or move protected classes, meals, rest, or your 10 PM
        Anki session.
      </p>
      <div className="science-smart-controls">
        {[15, 30, 45, 60].map((value) => (
          <button
            className={minutes === value ? 'active' : ''}
            key={value}
            onClick={() => setMinutes(value)}
          >
            {value} min
          </button>
        ))}
        <button className="science-primary" onClick={load}>
          Build plan
        </button>
      </div>
      {error && <p className="science-warning">{error}</p>}
      {plan && (
        <article>
          <span>{plan.subject}</span>
          <h4>{plan.title}</h4>
          <p>{plan.reason}</p>
          <ol>
            {plan.blocks.map((block) => (
              <li key={block.type}>
                <b>{block.minutes} min</b> · {block.type}
              </li>
            ))}
          </ol>
        </article>
      )}
    </section>
  );
}

export default function ScienceRevision({
  state,
  persistScience,
  onReset,
  workspaceLabel = 'Private study workspace',
}) {
  const [content, setContent] = useState(null);
  const [status, setStatus] = useState('loading');
  const [view, setView] = useState('overview');
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [query, setQuery] = useState('');
  const progress = state?.scienceProgress || emptyProgress();
  const [award, setAward] = useState(progress.preferences?.award || 'double');
  const [extensionOnly, setExtensionOnly] = useState(
    Boolean(progress.preferences?.extensionOnly)
  );
  const load = async () => {
    try {
      const data = await getScienceContent();
      setContent(data.content);
      setStatus('ready');
    } catch (error) {
      setStatus(
        error.response?.data?.message || 'Science content could not be loaded.'
      );
    }
  };
  useEffect(() => {
    load();
  }, []);
  useEffect(() => {
    setAward(progress.preferences?.award || 'double');
    setExtensionOnly(Boolean(progress.preferences?.extensionOnly));
  }, [progress.preferences?.award, progress.preferences?.extensionOnly]);
  const save = async (next) => {
    await persistScience(next);
  };
  const setPreference = async (nextAward, nextExtension) => {
    setAward(nextAward);
    setExtensionOnly(nextExtension);
    await save({
      ...progress,
      preferences: { award: nextAward, extensionOnly: nextExtension },
    });
  };
  const allowed = (item) =>
    award === 'triple'
      ? extensionOnly
        ? item.award === 'extension'
        : true
      : item.award !== 'extension';
  const topics =
    content?.topics
      .filter(allowed)
      .filter((item) =>
        `${item.subject} ${item.title} ${item.overview}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ) || [];
  const questions = content?.questions.filter(allowed) || [];
  const diagrams = content?.diagrams.filter(allowed) || [];
  const templates = content?.calculationTemplates.filter(allowed) || [];
  const graphDatasets = content?.graphDatasets.filter(allowed) || [];
  const mockBlueprints =
    content?.mockBlueprints.filter(
      (item) => award === 'triple' || item.award !== 'triple'
    ) || [];
  const attempts = progress.attempts || [];
  const subjectCards = ['Biology', 'Chemistry', 'Physics'].map((subject) => {
    const values = attempts.filter((item) => item.subject === subject);
    const correct = values.filter((item) => item.correct).length;
    const accuracy = values.length
      ? Math.round((correct / values.length) * 100)
      : null;
    const readiness =
      values.length < 5
        ? 'Insufficient evidence'
        : accuracy >= 80
          ? 'Building strong evidence'
          : accuracy >= 60
            ? 'Developing evidence'
            : 'Prioritise targeted practice';
    return { subject, attempts: values.length, accuracy, readiness };
  });
  if (status === 'loading')
    return (
      <section className="science-loading">
        Loading your private Science Revision Centre…
      </section>
    );
  if (status !== 'ready')
    return (
      <section className="science-loading">
        <h3>Science library unavailable</h3>
        <p>{status}</p>
        <button className="science-primary" onClick={load}>
          Retry
        </button>
      </section>
    );
  if (selectedTopic)
    return (
      <TopicPage topic={selectedTopic} onBack={() => setSelectedTopic(null)} />
    );
  if (view === 'mocks')
    return (
      <div className="science-centre">
        <button className="quiet-button" onClick={() => setView('overview')}>
          ← Revision Centre
        </button>
        <MockSimulator
          questions={questions}
          blueprints={mockBlueprints}
          progress={progress}
          persist={save}
        />
      </div>
    );
  if (view === 'graphs')
    return (
      <div className="science-centre">
        <button className="quiet-button" onClick={() => setView('overview')}>
          ← Revision Centre
        </button>
        <GraphLab datasets={graphDatasets} />
      </div>
    );
  if (view === 'sources')
    return (
      <div className="science-centre">
        <button className="quiet-button" onClick={() => setView('overview')}>
          ← Revision Centre
        </button>
        <section className="science-coverage">
          <h3>Private source coverage audit</h3>
          <p>
            All 172 supplied pages are represented below. Source PDFs remain
            local and are never sent to the browser.
          </p>
          {content.coverage.map((item) => (
            <div key={`${item.file}:${item.pageNumber}`}>
              <b>{item.file}</b>
              <span>Page {item.pageNumber}</span>
              <em className={item.auditStatus}>{item.auditStatus}</em>
              <small>
                {item.subject} · {item.award} · {item.concept}
              </small>
            </div>
          ))}
        </section>
      </div>
    );
  const nav = [
    ['overview', 'Overview'],
    ['topics', 'Topics'],
    ['tracker', 'Tracker'],
    ['practice', 'Practice'],
    ['mocks', 'Timed mocks'],
    ['calculations', 'Calculations'],
    ['diagrams', 'Diagrams'],
    ['graphs', 'Graphs + data'],
    ['blurt', 'Blurting'],
    ['practicals', 'Practicals + formulae'],
    ['smart', 'Smart revision'],
    ['sources', 'Sources'],
  ];
  return (
    <div className="science-centre">
      <header className="science-hero">
        <div>
          <p>{workspaceLabel.toUpperCase()}</p>
          <h2>Science Revision Centre</h2>
          <span>
            Original, booklet-referenced revision material that
            complements—rather than duplicates—your protected Anki study
            routine.
          </span>
        </div>
        <div className="science-hero-actions">
          <label>
            Award
            <select
              value={award}
              onChange={(event) => setPreference(event.target.value, false)}
            >
              <option value="double">Double Award</option>
              <option value="triple">Triple Award</option>
            </select>
          </label>
          {award === 'triple' && (
            <label className="science-check">
              <input
                type="checkbox"
                checked={extensionOnly}
                onChange={(event) => setPreference(award, event.target.checked)}
              />{' '}
              Extension only
            </label>
          )}
          <button className="economics-reset-button" onClick={onReset}>
            Reset science progress
          </button>
        </div>
      </header>
      <nav className="science-tabs">
        {nav.map(([id, label]) => (
          <button
            key={id}
            className={view === id ? 'active' : ''}
            onClick={() => setView(id)}
          >
            {label}
          </button>
        ))}
      </nav>
      {view === 'overview' && (
        <>
          <section className="science-stats">
            {subjectCards.map((item) => (
              <article key={item.subject}>
                <span>{item.subject}</span>
                <strong>
                  {item.accuracy === null ? '—' : `${item.accuracy}%`}
                </strong>
                <small>
                  {item.attempts} marked attempt{item.attempts === 1 ? '' : 's'}{' '}
                  · {item.readiness}
                </small>
                <button onClick={() => setView('practice')}>Practise →</button>
              </article>
            ))}
          </section>
          <section className="science-dashboard-grid">
            <article>
              <h3>Continue practice</h3>
              <p>
                Use original question prompts, self-marking where appropriate,
                and confidence checks to find genuine gaps.
              </p>
              <button
                className="science-primary"
                onClick={() => setView('practice')}
              >
                Open practice
              </button>
            </article>
            <article>
              <h3>Evidence not XP</h3>
              <p>
                {attempts.length} attempts and{' '}
                {(progress.calculationAttempts || []).length} calculation checks
                are available for recommendations. Readiness stays
                evidence-based.
              </p>
              <button
                className="science-primary"
                onClick={() => setView('tracker')}
              >
                Inspect tracker
              </button>
            </article>
            <article>
              <h3>Fast next step</h3>
              <p>
                Use a 15–60 minute Smart Revision plan without changing your
                existing Quest 9 timetable.
              </p>
              <button
                className="science-primary"
                onClick={() => setView('smart')}
              >
                Start smart revision
              </button>
            </article>
          </section>
        </>
      )}
      {view === 'topics' && (
        <section className="science-library">
          <div className="science-filterbar">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search topics, scientific terms or equations"
            />
          </div>
          <div className="science-topic-grid">
            {topics.map((topic) => (
              <button
                className="science-topic-card"
                key={topic.id}
                onClick={() => setSelectedTopic(topic)}
              >
                <span
                  className={topic.award === 'extension' ? 'extension' : 'core'}
                >
                  {awardLabel(topic.award)}
                </span>
                <h3>{topic.title}</h3>
                <p>{topic.overview}</p>
                <small>{sourceText(topic.references)}</small>
              </button>
            ))}
          </div>
        </section>
      )}
      {view === 'tracker' && (
        <Tracker
          requirements={content.requirements.filter(allowed)}
          progress={progress}
        />
      )}
      {view === 'practice' && (
        <Practice questions={questions} progress={progress} persist={save} />
      )}
      {view === 'calculations' && (
        <Calculations
          templates={templates}
          progress={progress}
          persist={save}
        />
      )}
      {view === 'diagrams' && (
        <DiagramLab diagrams={diagrams} progress={progress} persist={save} />
      )}
      {view === 'blurt' && (
        <Blurt topics={topics} progress={progress} persist={save} />
      )}
      {view === 'practicals' && (
        <section className="science-practical-grid">
          {content.practicals.filter(allowed).map((item) => (
            <article key={item.id}>
              <span>
                {item.subject} · {awardLabel(item.award)}
              </span>
              <h3>{item.title}</h3>
              <p>{item.variables}</p>
              <p className="science-warning">{item.safety}</p>
              <small>{sourceText(item.references)}</small>
            </article>
          ))}
          <article className="science-formula-hub">
            <h3>Formula bank</h3>
            {content.formulae
              .filter((item) => allowed({ award: item.award || 'core' }))
              .map((formula) => (
                <div key={formula.id}>
                  <b>{formula.name}</b>
                  <code>{formula.equation}</code>
                  <p>{formula.mistakes}</p>
                  <small>
                    {formula.units} · {formula.example}
                  </small>
                </div>
              ))}
            <h3>Command words</h3>
            {content.commandWords.map((item) => (
              <div key={item.id}>
                <b>{item.word}</b>
                <p>{item.guidance}</p>
                <small>{item.example}</small>
              </div>
            ))}
          </article>
        </section>
      )}
      {view === 'smart' && <SmartPlan award={award} />}
      {view === 'sources' && (
        <section className="science-coverage">
          <h3>Private source coverage</h3>
          <p>
            All 172 supplied booklet pages are represented by this source
            manifest. Visual-heavy ranges are identified for traceability; no
            source PDFs or artwork are sent to the browser.
          </p>
          {content.coverage.map((item, index) => (
            <div key={`${item.file}:${item.pages}:${index}`}>
              <b>{item.file}</b>
              <span>Pages {item.pages}</span>
              <em className={item.classification}>{item.classification}</em>
              <small>{item.topic}</small>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
