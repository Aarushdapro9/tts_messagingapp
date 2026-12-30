import { useState } from 'react';
import {
  convertInteger,
  logicGate,
  parseFraction,
} from '../revision/practice.mjs';
import { ComputerSciencePractice, MathsPractice } from '../revision/tools.jsx';
import CSExtra from '../revision/CSExtra.jsx';
import CSStudyResources from '../revision/CSStudyResources.jsx';
import CSRevisionCentre from '../revision/CSRevisionCentre.jsx';
import CSDiagrams from '../revision/CSDiagrams.jsx';
import CSCalculationDrill from '../revision/CSCalculationDrill.jsx';
import CSProcessExam from '../revision/CSProcessExam.jsx';
import HistoryPractice from '../revision/HistoryPractice.jsx';
import HistoryWorkshop from '../revision/HistoryWorkshop.jsx';
import HistoryMock from '../revision/HistoryMock.jsx';
import HistoryPpq from '../revision/HistoryPpq.jsx';
import GeographyWorkspace from '../revision/GeographyWorkspace.jsx';
import BusinessWorkspace from '../revision/BusinessWorkspace.jsx';
import EnglishLanguageWorkspace from '../revision/EnglishLanguageWorkspace.jsx';
import FurtherMathPractice from '../revision/FurtherMathPractice.jsx';
import TopicPractice from '../revision/TopicPractice.jsx';
import { COMPUTER_SCIENCE_TOPICS } from '../revision/CSContent.mjs';
import { withAdditionalCSQuestions } from '../revision/CSAdditional.mjs';
import { historyExtraNotes, historyExtraQuestions, historyExtraTimeline } from '../revision/historyExtra.mjs';
import { curriculumNotes } from '../revision/curriculumNotes.mjs';
import {
  historyRevisionQuestions,
  historyTimeline,
} from '../revision/historyContent.mjs';
import './subjectWorkspace.css';

function ComputerScienceTools() {
  const [base, setBase] = useState(10);
  const [value, setValue] = useState('');
  const [gate, setGate] = useState('AND');
  const [a, setA] = useState(false);
  const [b, setB] = useState(false);
  const result = convertInteger(value, base);
  const output = logicGate(gate, a, b);
  return (
    <>
      <section className="revision-tool">
        <h3>Number converter</h3>
        <p>Convert a non-negative whole number between bases.</p>
        <label>
          Input base{' '}
          <select
            value={base}
            onChange={(event) => setBase(Number(event.target.value))}
          >
            <option value="2">Binary</option>
            <option value="10">Decimal</option>
            <option value="16">Hexadecimal</option>
          </select>
        </label>
        <label>
          Number{' '}
          <input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            autoComplete="off"
          />
        </label>
        {value &&
          (result ? (
            <dl>
              <div>
                <dt>Binary</dt>
                <dd>{result.binary}</dd>
              </div>
              <div>
                <dt>Decimal</dt>
                <dd>{result.decimal}</dd>
              </div>
              <div>
                <dt>Hexadecimal</dt>
                <dd>{result.hexadecimal}</dd>
              </div>
            </dl>
          ) : (
            <p role="status">
              Enter a valid whole number within the supported range.
            </p>
          ))}
      </section>
      <section className="revision-tool">
        <h3>Logic gates</h3>
        <p>Change the inputs to explore the output.</p>
        <label>
          Gate{' '}
          <select
            value={gate}
            onChange={(event) => setGate(event.target.value)}
          >
            <option>AND</option>
            <option>OR</option>
            <option>XOR</option>
            <option>NOT</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={a}
            onChange={(event) => setA(event.target.checked)}
          />{' '}
          Input A: {Number(a)}
        </label>
        {gate !== 'NOT' && (
          <label>
            <input
              type="checkbox"
              checked={b}
              onChange={(event) => setB(event.target.checked)}
            />{' '}
            Input B: {Number(b)}
          </label>
        )}
        <p aria-live="polite">Output: {Number(output)}</p>
      </section>
    </>
  );
}

function MathsTools() {
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const parsed = parseFraction(answer);
  return (
    <section className="revision-tool">
      <h3>Fraction practice</h3>
      <p>Calculate 3/4 + 2/3. Give your answer as a fraction or decimal.</p>
      <label>
        Your answer{' '}
        <input
          value={answer}
          onChange={(event) => {
            setAnswer(event.target.value);
            setChecked(false);
          }}
        />
      </label>
      <button className="study-secondary" onClick={() => setChecked(true)}>
        Check answer
      </button>
      {checked && (
        <p role="status">
          {parsed === null
            ? 'Enter a number or fraction with a non-zero denominator.'
            : Math.abs(parsed - 17 / 12) < 0.0001
              ? 'Correct.'
              : 'Not quite. Find a common denominator first.'}
        </p>
      )}
      <details>
        <summary>Worked solution</summary>
        <p>3/4 = 9/12 and 2/3 = 8/12, so the sum is 17/12.</p>
      </details>
    </section>
  );
}

function HistoryTools() {
  const [topic, setTopic] = useState('All');
  const [answers, setAnswers] = useState({});
  return (
    <section className="revision-tool">
      <h3>History practice</h3>
      <p>
        Original questions and indicative guidance; these are not official mark
        schemes.
      </p>
      <label>
        Period{' '}
        <select
          value={topic}
          onChange={(event) => setTopic(event.target.value)}
        >
          <option>All</option>
          <option>Germany</option>
          <option>Cold War</option>
          <option>Russia</option>
        </select>
      </label>
      <details>
        <summary>Timeline and consequences</summary>
        <ol>
          {[...historyTimeline, ...historyExtraTimeline]
            .filter((item) => topic === 'All' || item.topic === topic)
            .slice()
            .sort((a, b) => a.year - b.year)
            .map((item) => (
              <li key={item.id}>
                <b>
                  {item.year}: {item.event}
                </b>
                <p>
                  {item.context} {item.consequence}
                </p>
              </li>
            ))}
        </ol>
      </details>
      <details>
        <summary>Revision notes</summary>
        {historyExtraNotes.filter((item) => topic === 'All' || item.topic === topic).map((item) => <article key={item.id}><h4>{item.title}</h4><p>{item.text}</p></article>)}
      </details>
      <div className="revision-questions">
        {[...historyRevisionQuestions, ...historyExtraQuestions]
          .filter((question) => topic === 'All' || question.topic === topic)
          .map((question) => (
            <article key={question.id}>
              <small>
                {question.topic} ·{' '}
                {question.format === 'mcq' ? 'Multiple choice' : 'Written'}
              </small>
              <p>{question.prompt}</p>
              {question.format === 'mcq' && (
                <>
                  <fieldset>
                    <legend>Choose an answer</legend>
                    {question.options.map((option, index) => (
                      <label key={option}>
                        <input
                          type="radio"
                          name={question.id}
                          checked={answers[question.id] === index}
                          onChange={() =>
                            setAnswers((current) => ({
                              ...current,
                              [question.id]: index,
                            }))
                          }
                        />{' '}
                        {option}
                      </label>
                    ))}
                  </fieldset>
                  {answers[question.id] !== undefined && (
                    <p role="status">
                      {answers[question.id] === question.answer
                        ? 'Correct.'
                        : 'Not quite.'}{' '}
                      {question.explanation}
                    </p>
                  )}
                </>
              )}
              <details>
                <summary>Indicative points</summary>
                <ul>
                  {question.guidance.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </details>
            </article>
          ))}
      </div>
    </section>
  );
}

export function ComputerScienceWorkspace() {
  return <div className="revision-workspace">
    <section className="revision-tool"><h3>Cambridge IGCSE Computer Science (0478)</h3><p>Original practice for the 2026–2028 syllabus. Paper 1 covers computer systems; Paper 2 covers algorithms, programming and logic. These questions are not official past papers.</p><a href="https://www.cambridgeinternational.org/Images/697167-2026-2028-syllabus.pdf" target="_blank" rel="noreferrer">View the official syllabus</a></section>
    <CSRevisionCentre />
    <CSDiagrams />
    <CSCalculationDrill />
    <CSProcessExam />
    <CSStudyResources />
    <ComputerScienceTools />
    <ComputerSciencePractice />
    <CSExtra />
    <TopicPractice title="Computer Science topics" topics={withAdditionalCSQuestions(COMPUTER_SCIENCE_TOPICS)} />
  </div>;
}

export default function SubjectWorkspace({
  subject,
  curriculum,
  onBack,
  topicProgress = {},
  excludedUnitIds = [],
  onPathwaySelect,
  onTopicStatus,
  historySession,
  onSaveHistorySession,
  onHistoryDraft,
  getHistoryDraft,
  historySavedAt,
  historySaveError,
  historyWorkshopDrafts,
  onSaveHistoryWorkshop,
  historyMock,
  historyMockArchive,
  onSaveHistoryMock,
  historyAiAttempts,
  onMarkHistoryAnswer,
  historyPpqDrafts,
  onSaveHistoryPpq,
  historyPpqAttempts,
  onSubmitHistoryPpq,
}) {
  const entry = (curriculum?.subjects || []).find(
    (item) => item.subject === subject
  );
  const [tab, setTab] = useState('curriculum');
  const [savingUnit, setSavingUnit] = useState('');
  const [error, setError] = useState('');
  const updateTopic = async (id, value) => {
    try {
      setSavingUnit(id);
      setError('');
      await onTopicStatus(id, value);
    } catch (issue) {
      setError(
        issue.response?.data?.message ||
          'Could not save your progress. Please try again.'
      );
    } finally {
      setSavingUnit('');
    }
  };
  return (
    <div className="revision-workspace">
      <button className="study-secondary" onClick={onBack}>
        ← All subjects
      </button>
      <header>
        <p className="study-eyebrow">Subject workspace</p>
        <h2>{subject}</h2>
        <p>Curriculum reference and original practice.</p>
      </header>
      <nav className="revision-tabs" aria-label={`${subject} workspace`}>
        <button
          aria-pressed={tab === 'curriculum'}
          onClick={() => setTab('curriculum')}
        >
          Curriculum
        </button>
        <button
          aria-pressed={tab === 'practice'}
          onClick={() => setTab('practice')}
        >
          Practice
        </button>
      </nav>
      {tab === 'curriculum' ? (
        <section>
          <h3>Curriculum reference</h3>
          <p>
            Some entries need further verification. Check your teaching group
            and teacher's guidance. Your self-assessment is saved to your
            account and is not an exam grade.
          </p>
          {curriculumNotes[subject] && <p>{curriculumNotes[subject]}</p>}
          {onPathwaySelect && ['Mathematics', 'Chinese'].includes(subject) && entry?.units?.length > 1 && (
            <label>
              {subject === 'Chinese' ? 'Your Chinese pathway' : 'Your mathematics teaching group'}
              <select value={entry.units.filter((unit) => !excludedUnitIds.includes(unit.id)).length === 1 ? entry.units.find((unit) => !excludedUnitIds.includes(unit.id)).id : ''} disabled={Boolean(savingUnit)} onChange={async (event) => {
                if (!event.target.value) return;
                try {
                  setSavingUnit('pathway');
                  setError('');
                  await onPathwaySelect(event.target.value, entry.units.map((unit) => unit.id));
                } catch (issue) {
                  setError(issue.response?.data?.message || 'Could not save your pathway.');
                } finally {
                  setSavingUnit('');
                }
              }}>
                <option value="">Choose your pathway</option>
                {entry.units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
              </select>
              <small>Future generated sessions use this choice; existing sessions stay in your timetable.</small>
            </label>
          )}
          {error && <p role="alert">{error}</p>}
          {entry?.units?.length ? (
            <ul className="revision-curriculum">
              {entry.units.map((unit) => (
                <li key={unit.id}>
                  <label>
                    {unit.name}{' '}
                    <select
                      aria-label={`Progress for ${unit.name}`}
                      value={topicProgress[unit.id] || 'unstarted'}
                      disabled={Boolean(savingUnit) || !onTopicStatus}
                      onChange={(event) =>
                        updateTopic(unit.id, event.target.value)
                      }
                    >
                      <option value="unstarted">Not started</option>
                      <option value="learning">Learning</option>
                      <option value="review">Ready to review</option>
                    </select>
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <p>No curriculum entries are available for this subject.</p>
          )}
        </section>
      ) : subject === 'History' ? (
        <>
          <HistoryPpq initialDrafts={historyPpqDrafts} onSave={onSaveHistoryPpq} attempts={historyPpqAttempts} onSubmit={onSubmitHistoryPpq} />
          <HistoryPractice initialSession={getHistoryDraft?.() || historySession} onSave={onSaveHistorySession} onDraftChange={onHistoryDraft} savedAt={historySavedAt} externalSaveError={historySaveError} />
          <HistoryMock initialSession={historyMock} archive={historyMockArchive} onSave={onSaveHistoryMock} aiAttempts={historyAiAttempts} onMark={onMarkHistoryAnswer} />
          <HistoryWorkshop initialDrafts={historyWorkshopDrafts} onSave={onSaveHistoryWorkshop} />
          <HistoryTools />
        </>
      ) : subject === 'Computer Science' ? (
        <ComputerScienceWorkspace />
      ) : subject === 'Mathematics' ? (
        <>
          <MathsTools />
          <MathsPractice />
        </>
      ) : subject === 'Geography' ? (
        <GeographyWorkspace />
      ) : subject === 'Business' ? (
        <BusinessWorkspace />
      ) : subject === 'English Language' ? (
        <EnglishLanguageWorkspace />
      ) : subject === 'Further Mathematics' ? (
        <FurtherMathPractice />
      ) : (
        <section>
          <h3>Independent recall</h3>
          <p>Choose a topic from the curriculum and explain its key ideas without notes. Then check your explanation against your class materials and correct any gaps.</p>
          <p>A dedicated question bank for {subject} has not been added yet.</p>
          <label>Your recall notes <textarea rows="6" placeholder="Write what you remember, then check your notes." /></label>
          <small>These notes are temporary and are not saved.</small>
        </section>
      )}
    </div>
  );
}
