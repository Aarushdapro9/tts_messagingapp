import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FiHome,
  FiCalendar,
  FiBookOpen,
  FiFlag,
  FiBarChart2,
  FiFolder,
  FiSettings,
  FiShield,
  FiMessageSquare,
} from 'react-icons/fi';
import {
  addStudyCommitment,
  addStudyExam,
  cancelStudyOccurrence,
  deleteStudyCommitment,
  getStudyAdminOverview,
  getStudyPublic,
  getStudyWorkspace,
  grantStudyTestPlan,
  regenerateStudyTimetable,
  requestStudyAccess,
  reviewStudyStudent,
  saveStudyWorkspace,
  saveStudyHistorySession,
  saveStudyHistoryWorkshop,
  saveStudyHistoryMock,
  markStudyHistoryAnswer,
  saveStudyHistoryPpq,
  submitStudyHistoryPpq,
  setStudyRegistration,
  studyStatus,
  submitStudyFeedback,
  updateStudyAdminSettings,
  updateStudyTopicProgress,
} from '../apis/study';
import {
  resetEconomicsProgress,
  resetScienceProgress,
  saveEconomicsProgress,
  saveScienceProgress,
} from '../apis/quest9';
import EconomicsPractice from '../components/EconomicsPractice';
import ScienceRevision from '../components/ScienceRevision';
import SubjectWorkspace from '../components/SubjectWorkspace';
import { verifiedMockExams } from '../revision/mockExams.mjs';
import MockPreparation from '../revision/MockPreparation';
import './studyPlatform.css';
import './studyPlatform-premium.css';
import './studyPlatform-v2.css';
import './studyPlatform-refined.css';

const categories = [
  'School lesson',
  'Private tuition',
  'Online class',
  'Extracurricular',
  'Sports training',
  'Music lesson',
  'Homework',
  'Anki',
  'Meal',
  'Travel',
  'Family',
  'Work or volunteering',
  'Appointment',
  'Break or rest',
  'Sleep',
  'Other',
];
const iso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const today = () => iso(new Date());
const addDays = (date, amount) => {
  const next = new Date(`${date}T12:00:00`);
  next.setDate(next.getDate() + amount);
  return iso(next);
};
const monday = (date) => {
  const value = new Date(`${date}T12:00:00`);
  value.setDate(value.getDate() - ((value.getDay() + 6) % 7));
  return iso(value);
};
const formatDay = (date) =>
  new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(`${date}T12:00:00`));
const token = () => {
  try {
    return (
      JSON.parse(localStorage.getItem('userInfo') || '{}').token ||
      localStorage.getItem('userToken')
    );
  } catch {
    return localStorage.getItem('userToken');
  }
};
const emptyCommitment = (date = today()) => ({
  name: '',
  category: 'School lesson',
  subject: '',
  start: '08:00',
  end: '09:00',
  date,
  recurrence: 'once',
  weekdays: [new Date(`${date}T12:00:00`).getDay()],
  startDate: date,
  endDate: '',
  profile: 'normal',
  location: '',
  notes: '',
  color: '#7c5cff',
  preparationMinutes: 0,
  travelMinutes: 0,
  fixed: true,
});

function Notice({ children, error = false }) {
  return (
    <p className={`study-notice ${error ? 'study-error' : ''}`}>{children}</p>
  );
}
function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState('bug');
  const [message, setMessage] = useState('');
  const [note, setNote] = useState('');
  const send = async () => {
    try {
      await submitStudyFeedback(type, message);
      setMessage('');
      setNote('Sent privately to the owner.');
    } catch (error) {
      setNote(error.response?.data?.message || error.message);
    }
  };
  return (
    <aside className="study-feedback">
      <button className="study-secondary" onClick={() => setOpen(!open)}>
        Feedback
      </button>
      {open && (
        <div className="study-card">
          <h2>Private feedback</h2>
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
          >
            <option value="bug">Bug report</option>
            <option value="suggestion">Suggestion</option>
          </select>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="What happened or what would help?"
          />
          <button className="study-primary" onClick={send}>
            Send privately
          </button>
          {note && <small>{note}</small>}
        </div>
      )}
    </aside>
  );
}
export function Onboarding({ state, curriculum, onSave }) {
  const [draft, setDraft] = useState(state);
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const subjects = curriculum.subjects || [];
  const mathsUnits =
    subjects.find((entry) => entry.subject === 'Mathematics')?.units || [];
  const chineseUnits = subjects.find((entry) => entry.subject === 'Chinese')?.units || [];
  const toggle = (subject) =>
    setDraft((current) => ({
      ...current,
      profile: {
        ...current.profile,
        subjects: current.profile.subjects.includes(subject)
          ? current.profile.subjects.filter((item) => item !== subject)
          : [...current.profile.subjects, subject],
        excludedUnitIds:
          subject === 'Mathematics' &&
          !current.profile.subjects.includes(subject) &&
          mathsUnits.length >= 2 &&
          !mathsUnits.some((unit) =>
            (current.profile.excludedUnitIds || []).includes(unit.id)
          )
            ? [
                ...new Set([
                  ...(current.profile.excludedUnitIds || []).filter(
                    (id) => id !== mathsUnits[0].id
                  ),
                  mathsUnits[1].id,
                ]),
              ]
            : current.profile.excludedUnitIds || [],
      },
    }));
  const saveStep = async (complete = false) => {
    try {
      setSaving(true);
      setError('');
      const saved = await onSave({ ...draft, onboardingComplete: complete });
      if (!complete) {
        setDraft(saved);
        setStep((current) => Math.min(3, current + 1));
      }
    } catch (issue) {
      setError(
        issue.response?.data?.message ||
          issue.message ||
          'Unable to save your setup.'
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <section className="study-card study-onboarding">
      <p className="study-eyebrow">Personal set-up</p>
      <h1>Build a timetable around your real life.</h1>
      <p>
        Step {step} of 3. Your progress is saved between steps and stays private
        to this account.
      </p>
      {step === 1 && (
        <div className="study-form-grid">
          <label>
            Year group
            <input
              value={draft.profile.yearGroup || ''}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  profile: { ...draft.profile, yearGroup: event.target.value },
                })
              }
              placeholder="e.g. Year 11"
            />
          </label>
          <label>
            Exam period
            <input
              type="date"
              value={draft.profile.examPeriod || ''}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  profile: { ...draft.profile, examPeriod: event.target.value },
                })
              }
            />
          </label>
        </div>
      )}
      {step === 2 && (
        <>
          <h2>Select your subjects</h2>
          <div className="study-subject-picker">
            {subjects.map((entry) => (
              <label
                key={entry.subject}
                className={
                  draft.profile.subjects.includes(entry.subject)
                    ? 'selected'
                    : ''
                }
              >
                <input
                  type="checkbox"
                  checked={draft.profile.subjects.includes(entry.subject)}
                  onChange={() => toggle(entry.subject)}
                />
                {entry.subject}
                <small>{entry.units.length} planned units</small>
              </label>
            ))}
          </div>
          {draft.profile.subjects.includes('Mathematics') &&
            mathsUnits.length >= 2 && (
              <label>
                Mathematics teaching group
                <select
                  value={
                    (draft.profile.excludedUnitIds || []).includes(
                      mathsUnits[0].id
                    )
                      ? mathsUnits[1].id
                      : mathsUnits[0].id
                  }
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      profile: {
                        ...current.profile,
                        excludedUnitIds: [
                          ...(current.profile.excludedUnitIds || []).filter(
                            (id) => !mathsUnits.some((unit) => unit.id === id)
                          ),
                          ...mathsUnits
                            .filter((unit) => unit.id !== event.target.value)
                            .map((unit) => unit.id),
                        ],
                      },
                    }))
                  }
                >
                  {mathsUnits.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
          {draft.profile.subjects.includes('Chinese') && chineseUnits.length > 1 && (
            <label>
              Chinese pathway
              <select value={draft.profile.chinesePathwayId || ''} onChange={(event) => {
                const chosen = event.target.value;
                setDraft((current) => ({ ...current, profile: { ...current.profile, chinesePathwayId: chosen, excludedUnitIds: [...(current.profile.excludedUnitIds || []).filter((id) => !chineseUnits.some((unit) => unit.id === id)), ...chineseUnits.filter((unit) => unit.id !== chosen).map((unit) => unit.id)] } }));
              }}>
                <option value="">Choose your pathway</option>
                {chineseUnits.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
              </select>
            </label>
          )}
        </>
      )}
      {step === 3 && (
        <div className="study-form-grid">
          <label>
            Daily revision limit
            <select
              value={draft.settings.maximumDailyMinutes}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  settings: {
                    ...draft.settings,
                    maximumDailyMinutes: Number(event.target.value),
                  },
                })
              }
            >
              <option value="60">60 minutes</option>
              <option value="90">90 minutes</option>
              <option value="120">2 hours</option>
              <option value="180">3 hours</option>
              <option value="240">4 hours</option>
            </select>
          </label>
          <label>
            Availability starts
            <input
              type="time"
              value={draft.settings.preferredStart}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  settings: {
                    ...draft.settings,
                    preferredStart: event.target.value,
                  },
                })
              }
            />
          </label>
          <label>
            Availability ends
            <input
              type="time"
              value={draft.settings.preferredEnd}
              onChange={(event) =>
                setDraft({
                  ...draft,
                  settings: {
                    ...draft.settings,
                    preferredEnd: event.target.value,
                  },
                })
              }
            />
          </label>
        </div>
      )}
      {error && <Notice error>{error}</Notice>}
      <div className="study-actions">
        {step > 1 && (
          <button
            className="study-secondary"
            onClick={() => setStep((current) => current - 1)}
          >
            Back
          </button>
        )}
        <button
          className="study-primary"
          disabled={saving || (step === 2 && (!draft.profile.subjects.length || (draft.profile.subjects.includes('Chinese') && chineseUnits.length > 1 && !chineseUnits.some((unit) => unit.id === draft.profile.chinesePathwayId))))}
          onClick={() => saveStep(step === 3)}
        >
          {saving
            ? 'Saving…'
            : step === 3
              ? 'Open my workspace'
              : 'Save and continue'}
        </button>
      </div>
    </section>
  );
}

function CommitmentForm({ curriculum, initial, onSubmit, onCancel }) {
  const [draft, setDraft] = useState(initial);
  const update = (key, value) =>
    setDraft((current) => ({ ...current, [key]: value }));
  const recurring = draft.recurrence !== 'once';
  return (
    <form
      className="study-commitment-form"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit({
          ...draft,
          date: recurring ? '' : draft.date,
        });
      }}
    >
      <h2>{initial.id ? 'Edit commitment' : 'Add a commitment'}</h2>
      <div className="study-form-grid">
        <label>
          Name
          <input
            required
            value={draft.name}
            onChange={(event) => update('name', event.target.value)}
            placeholder="e.g. Monday maths tuition"
          />
        </label>
        <label>
          Category
          <select
            value={draft.category}
            onChange={(event) => update('category', event.target.value)}
          >
            {categories.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
        </label>
        <label>
          Subject (optional)
          <select
            value={draft.subject}
            onChange={(event) => update('subject', event.target.value)}
          >
            <option value="">No subject</option>
            {curriculum.subjects.map((entry) => (
              <option key={entry.subject}>{entry.subject}</option>
            ))}
          </select>
        </label>
        <label>
          Profile
          <select
            value={draft.profile}
            onChange={(event) => update('profile', event.target.value)}
          >
            <option value="normal">Normal school week</option>
            <option value="holiday">School holiday</option>
            <option value="exam">Exam week</option>
            <option value="custom">Custom range</option>
          </select>
        </label>
        <label>
          Start
          <input
            type="time"
            value={draft.start}
            onChange={(event) => update('start', event.target.value)}
          />
        </label>
        <label>
          End
          <input
            type="time"
            value={draft.end}
            onChange={(event) => update('end', event.target.value)}
          />
        </label>
        <label>
          Repeat
          <select
            value={draft.recurrence}
            onChange={(event) => {
              const recurrence = event.target.value;
              setDraft((current) => ({
                ...current,
                recurrence,
                date:
                  recurrence === 'once'
                    ? current.date || current.startDate || today()
                    : '',
              }));
            }}
          >
            <option value="once">One time</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="fortnightly">Fortnightly</option>
            <option value="custom">Custom weekdays</option>
          </select>
        </label>
        {!recurring ? (
          <label>
            Date
            <input
              type="date"
              value={draft.date}
              onChange={(event) => update('date', event.target.value)}
            />
          </label>
        ) : (
          <>
            <label>
              Starts
              <input
                type="date"
                value={draft.startDate}
                onChange={(event) => update('startDate', event.target.value)}
              />
            </label>
            <label>
              Ends (optional)
              <input
                type="date"
                value={draft.endDate || ''}
                onChange={(event) => update('endDate', event.target.value)}
              />
            </label>
          </>
        )}
        <label>
          Preparation buffer
          <input
            type="number"
            min="0"
            max="180"
            value={draft.preparationMinutes}
            onChange={(event) =>
              update('preparationMinutes', Number(event.target.value))
            }
          />
        </label>
        <label>
          Travel buffer
          <input
            type="number"
            min="0"
            max="180"
            value={draft.travelMinutes}
            onChange={(event) =>
              update('travelMinutes', Number(event.target.value))
            }
          />
        </label>
        <label>
          Colour
          <input
            type="color"
            value={draft.color}
            onChange={(event) => update('color', event.target.value)}
          />
        </label>
        <label>
          Location
          <input
            value={draft.location || ''}
            onChange={(event) => update('location', event.target.value)}
          />
        </label>
      </div>
      {recurring && draft.recurrence !== 'daily' && (
        <fieldset>
          <legend>Weekdays</legend>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
            (day, index) => (
              <label className="study-day-toggle" key={day}>
                <input
                  type="checkbox"
                  checked={draft.weekdays.includes(index)}
                  onChange={() =>
                    update(
                      'weekdays',
                      draft.weekdays.includes(index)
                        ? draft.weekdays.filter((item) => item !== index)
                        : [...draft.weekdays, index]
                    )
                  }
                />
                {day}
              </label>
            )
          )}
        </fieldset>
      )}
      <label className="study-check">
        <input
          type="checkbox"
          checked={draft.fixed !== false}
          onChange={(event) => update('fixed', event.target.checked)}
        />
        Protect this time from automatic revision scheduling
      </label>
      <label>
        Notes
        <textarea
          value={draft.notes || ''}
          onChange={(event) => update('notes', event.target.value)}
        />
      </label>
      <div className="study-actions">
        <button className="study-primary">Save commitment</button>
        <button type="button" className="study-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export function Calendar({
  state,
  view,
  anchor,
  onAnchor,
  onEdit,
  onCancel,
  onTaskDrop,
}) {
  const dates =
    view === 'day'
      ? [anchor]
      : view === 'week'
        ? Array.from({ length: 7 }, (_, index) =>
            addDays(monday(anchor), index)
          )
        : Array.from({ length: 28 }, (_, index) =>
            addDays(monday(anchor), index)
          );
  const occurred = (commitment, date) => {
    const profile =
      state.settings.profiles.find(
        (item) =>
          item.startDate <= date && (!item.endDate || item.endDate >= date)
      )?.type || 'normal';
    if (commitment.profile !== 'normal' && commitment.profile !== profile)
      return false;
    if (
      date < commitment.startDate ||
      (commitment.endDate && date > commitment.endDate)
    )
      return false;
    if (
      state.cancelledOccurrences.some(
        (item) => item.commitmentId === commitment.id && item.date === date
      )
    )
      return false;
    if (commitment.recurrence === 'once') return commitment.date === date;
    if (commitment.recurrence === 'daily') return true;
    const weekday = new Date(`${date}T12:00:00`).getDay();
    if (!commitment.weekdays.includes(weekday)) return false;
    if (commitment.recurrence === 'fortnightly')
      return (
        Math.floor(
          (Date.parse(`${date}T00:00:00Z`) -
            Date.parse(`${commitment.startDate}T00:00:00Z`)) /
            86400000 /
            7
        ) %
          2 ===
        0
      );
    return true;
  };
  const hasEvents = dates.some((date) =>
    state.tasks.some((item) => item.date === date) ||
    state.commitments.some((item) => occurred(item, date)) ||
    (state.exams || []).some((item) => item.date === date)
  );
  return (
    <>
      <div className="study-calendar-tools">
        <button
          onClick={() =>
            onAnchor(
              addDays(
                anchor,
                view === 'month' ? -28 : view === 'week' ? -7 : -1
              )
            )
          }
        >
          ← Earlier
        </button>
        <strong>
          {view === 'month'
            ? `${formatDay(dates[0])} – ${formatDay(dates.at(-1))}`
            : view === 'week'
              ? `Week of ${formatDay(dates[0])}`
              : formatDay(anchor)}
        </strong>
        <button onClick={() => onAnchor(today())}>Today</button>
        <button
          onClick={() =>
            onAnchor(
              addDays(anchor, view === 'month' ? 28 : view === 'week' ? 7 : 1)
            )
          }
        >
          Later →
        </button>
      </div>
      {!hasEvents && <p role="status">No revision sessions, commitments or exams in this view. Use Today or Later to check another date; new revision is generated from today onwards.</p>}
      <div className={`study-calendar ${view}`}>
        {dates.map((date) => (
          <section
            className="study-day"
            key={date}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => onTaskDrop?.(date)}
          >
            <header>{formatDay(date)}</header>
            {(state.exams || []).filter((item) => item.date === date).map((item) => (
              <div key={item.id} className="study-event exam">
                <b>{item.time}</b>{item.subject} · {item.paper || 'Exam'}<small>exam · {item.duration || 120} min</small>
              </div>
            ))}
            {state.commitments
              .filter((item) => occurred(item, date))
              .map((item) => (
                <button
                  key={item.id}
                  className="study-event commitment"
                  style={{ '--event-color': item.color }}
                  onClick={() => onEdit(item)}
                  title="Edit commitment"
                >
                  <b>
                    {item.start}–{item.end}
                  </b>
                  {item.name}
                  {item.fixed && <small>protected</small>}
                </button>
              ))}
            {state.tasks
              .filter((item) => item.date === date)
              .map((item) => (
                <button
                  key={item.id}
                  className={`study-event task ${item.completed ? 'done' : ''}`}
                  draggable={!item.completed}
                  onDragStart={() => onTaskDrop?.({ task: item })}
                >
                  <b>
                    {item.start}–{item.end}
                  </b>
                  {item.title}
                  <small>{item.completed ? 'completed' : 'revision'}</small>
                </button>
              ))}
          </section>
        ))}
      </div>
    </>
  );
}

function ProfileRanges({ state, onSave }) {
  const [profile, setProfile] = useState({
    type: 'holiday',
    startDate: today(),
    endDate: today(),
  });
  const add = () =>
    onSave({
      ...state,
      settings: {
        ...state.settings,
        profiles: [...(state.settings.profiles || []), profile],
      },
    });
  const remove = (index) =>
    onSave({
      ...state,
      settings: {
        ...state.settings,
        profiles: state.settings.profiles.filter((_, item) => item !== index),
      },
    });
  return (
    <section className="study-card">
      <h2>Schedule profiles</h2>
      <p>
        Profiles apply holiday or exam-only commitments only in their selected
        dates. Normal weekly commitments still continue as usual.
      </p>
      <div className="study-form-grid">
        <label>
          Type
          <select
            value={profile.type}
            onChange={(event) =>
              setProfile({ ...profile, type: event.target.value })
            }
          >
            <option value="holiday">School holiday</option>
            <option value="exam">Exam week</option>
            <option value="custom">Custom period</option>
          </select>
        </label>
        <label>
          Starts
          <input
            type="date"
            value={profile.startDate}
            onChange={(event) =>
              setProfile({ ...profile, startDate: event.target.value })
            }
          />
        </label>
        <label>
          Ends
          <input
            type="date"
            value={profile.endDate}
            onChange={(event) =>
              setProfile({ ...profile, endDate: event.target.value })
            }
          />
        </label>
        <button className="study-secondary" onClick={add}>
          Add profile
        </button>
      </div>
      {(state.settings.profiles || []).map((item, index) => (
        <div
          className="study-list-item"
          key={`${item.type}-${item.startDate}-${index}`}
        >
          <div>
            <b>{item.type}</b>
            <small>
              {item.startDate} – {item.endDate || 'ongoing'}
            </small>
          </div>
          <button className="danger" onClick={() => remove(index)}>
            Remove
          </button>
        </div>
      ))}
    </section>
  );
}

function ScienceWorkspace({ state, onProgress }) {
  const persist = async (scienceProgress) => {
    const result = await saveScienceProgress(scienceProgress);
    onProgress(result.state.scienceProgress, result.state);
  };
  const reset = async () => {
    const result = await resetScienceProgress();
    onProgress(result.state.scienceProgress, result.state);
  };
  return (
    <ScienceRevision
      state={{ scienceProgress: state.scienceProgress }}
      persistScience={persist}
      onReset={reset}
      workspaceLabel="Private study workspace"
    />
  );
}

function EconomicsWorkspace({ state, onProgress, draftStorageKey }) {
  const persist = async (economicsPractice) => {
    const result = await saveEconomicsProgress(economicsPractice);
    onProgress(result.state.economicsPractice, result.state);
    return result.state;
  };
  const reset = async () => {
    const result = await resetEconomicsProgress();
    onProgress(result.state.economicsPractice, result.state);
  };
  return (
    <EconomicsPractice
      state={{ economicsPractice: state.economicsPractice }}
      persistEconomics={persist}
      onResetProgress={reset}
      draftStorageKey={draftStorageKey}
    />
  );
}

function Workspace({ initial, curriculum, owner, status, onStatusUpdate }) {
  const location = useLocation();
  const initialSection =
    location.pathname.endsWith('/admin') && owner
      ? 'admin'
      : location.pathname.endsWith('/timetable')
        ? 'planner'
        : location.pathname.endsWith('/subjects')
          ? 'study'
          : location.pathname.endsWith('/analytics')
            ? 'progress'
            : 'home';
  const [state, setState] = useState(initial);
  const historyRevision = useRef(initial.revisionProgress?.historySession?.revision || 0);
  const historyQueue = useRef(Promise.resolve());
  const historyAcknowledged = useRef(initial.revisionProgress?.historySession?.updatedAt || 0);
  const historyDraft = useRef(initial.revisionProgress?.historySession || null);
  const workshopRevision = useRef(initial.revisionProgress?.historyWorkshop?.revision || 0);
  const workshopQueue = useRef(Promise.resolve());
  const workshopDraft = useRef(initial.revisionProgress?.historyWorkshop?.drafts || {});
  const mockRevision = useRef(initial.revisionProgress?.historyMock?.revision || 0);
  const mockQueue = useRef(Promise.resolve());
  const mockDraft = useRef(initial.revisionProgress?.historyMock || null);
  const ppqRevision = useRef(initial.revisionProgress?.historyPpq?.revision || 0);
  const ppqQueue = useRef(Promise.resolve());
  const ppqDraft = useRef(initial.revisionProgress?.historyPpq?.drafts || {});
  const [historySaveError, setHistorySaveError] = useState('');
  const keepHistoryDraft = useCallback((session) => { historyDraft.current = session; }, []);
  const getHistoryDraft = useCallback(() => historyDraft.current, []);
  const saveHistoryPpq = useCallback((drafts) => {
    ppqDraft.current=drafts;
    const save=ppqQueue.current.catch((error)=>{if(error.response?.status===409) throw error;}).then(async()=>{
      const response=await saveStudyHistoryPpq({revision:ppqRevision.current,drafts});
      ppqRevision.current=response.state.revisionProgress.historyPpq.revision;
      setState((current)=>{
        const incoming=response.state;
        if(Date.parse(incoming?.updatedAt)<Date.parse(current?.updatedAt))return current;
        return owner?{...incoming,scienceProgress:current.scienceProgress,economicsPractice:current.economicsPractice}:incoming;
      });
    });
    ppqQueue.current=save;
    return save;
  },[owner]);
  const saveHistoryMock = useCallback((mock) => {
    mockDraft.current = mock;
    const save = mockQueue.current.catch((error) => { if (error.response?.status === 409) throw error; }).then(async () => {
      const response = await saveStudyHistoryMock({ ...mock, revision: mockRevision.current });
      mockRevision.current = response.state.revisionProgress.historyMock.revision;
      setState((current) => {
        const incoming=response.state;
        if (Date.parse(incoming?.updatedAt) < Date.parse(current?.updatedAt)) return current;
        return owner ? { ...incoming, scienceProgress:current.scienceProgress, economicsPractice:current.economicsPractice } : incoming;
      });
    });
    mockQueue.current=save;
    return save;
  },[owner]);
  const saveHistoryWorkshop = useCallback((drafts) => {
    workshopDraft.current = drafts;
    const save = workshopQueue.current.catch((error) => {
      if (error.response?.status === 409) throw error;
    }).then(async () => {
      const response = await saveStudyHistoryWorkshop({ revision: workshopRevision.current, drafts });
      workshopRevision.current = response.state.revisionProgress.historyWorkshop.revision;
      setState((current) => {
        const incoming = response.state;
        if (Date.parse(incoming?.updatedAt) < Date.parse(current?.updatedAt)) return current;
        return owner ? { ...incoming, scienceProgress: current.scienceProgress, economicsPractice: current.economicsPractice } : incoming;
      });
    });
    workshopQueue.current = save;
    return save;
  }, [owner]);
  const acceptServerState = (incoming) => setState((current) => {
    if (Date.parse(incoming?.updatedAt) < Date.parse(current?.updatedAt)) return current;
    return owner ? { ...incoming, scienceProgress: current.scienceProgress, economicsPractice: current.economicsPractice } : incoming;
  });
  const saveHistorySession = useCallback((session) => {
    const save = historyQueue.current.catch(() => {}).then(async () => {
      let response;
      try {
        response = await saveStudyHistorySession({ ...session, revision: historyRevision.current });
      } catch (error) {
        setHistorySaveError(error.response?.data?.message || 'Could not save History practice. Retry when connected.');
        throw error;
      }
      historyRevision.current = response.state.revisionProgress.historySession.revision;
      historyAcknowledged.current = Math.max(historyAcknowledged.current, session.updatedAt);
      setHistorySaveError('');
      setState((current) => {
        const incoming = response.state;
        if (Date.parse(incoming?.updatedAt) < Date.parse(current?.updatedAt)) return current;
        return owner ? { ...incoming, scienceProgress: current.scienceProgress, economicsPractice: current.economicsPractice } : incoming;
      });
    });
    historyQueue.current = save;
    return save;
  }, [owner]);
  const [section, setSection] = useState(initialSection);
  const [studyView, setStudyView] = useState('focus');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [view, setView] = useState('week');
  const [anchor, setAnchor] = useState(today());
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState('');
  const [dragged, setDragged] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [focusRunning, setFocusRunning] = useState(false);
  const [focusSeconds, setFocusSeconds] = useState(25 * 60);
  const [examDraft, setExamDraft] = useState({
    subject: '',
    paper: '',
    date: today(),
    time: '09:00',
    duration: 120,
  });
  const [savingExam, setSavingExam] = useState(false);
  const [resourceDraft, setResourceDraft] = useState({
    title: '',
    subject: '',
    type: 'link',
    url: '',
    tags: '',
  });
  const accountId = (() => {
    try {
      return (
        JSON.parse(localStorage.getItem('userInfo') || '{}')._id ||
        JSON.parse(localStorage.getItem('userInfo') || '{}').id ||
        'study-user'
      );
    } catch {
      return 'study-user';
    }
  })();
  const save = async (next) => {
    const response = await saveStudyWorkspace(next);
    acceptServerState(response.state);
    setMessage('Saved and synced across your devices.');
  };
  const saveOnboarding = async (next) => {
    const response = await saveStudyWorkspace(next);
    acceptServerState(response.state);
    if (next.onboardingComplete) {
      try {
        const plan = await regenerateStudyTimetable(today());
        acceptServerState(plan.state);
        setMessage(plan.state.scheduleWarning || 'Your timetable is ready.');
      } catch (error) {
        setMessage(
          error.response?.data?.message ||
            'Your setup was saved, but your timetable could not be generated. Try Generate timetable.'
        );
      }
    }
    return response.state;
  };
  const processCommitment = async (commitment) => {
    try {
      const response = commitment.id
        ? await import('../apis/study').then(({ updateStudyCommitment }) =>
            updateStudyCommitment(commitment.id, commitment)
          )
        : await addStudyCommitment(commitment);
      acceptServerState(response.state);
      setEditing(null);
      setMessage(
        response.state.scheduleWarning ||
          'Commitment saved. Unfinished work was rescheduled without touching completed sessions.'
      );
    } catch (error) {
      setMessage(error.response?.data?.message || error.message);
    }
  };
  const regenerate = async () => {
    try {
      const response = await regenerateStudyTimetable(today());
      acceptServerState(response.state);
      setAnchor(today());
      setMessage(
        response.state.scheduleWarning ||
          'Timetable regenerated around protected commitments.'
      );
    } catch (error) {
      setMessage(error.response?.data?.message || error.message);
    }
  };
  const exportIcs = () => {
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Quest 9//Study timetable//EN',
    ];
    state.commitments.forEach((item) => {
      if (item.recurrence !== 'once') return;
      lines.push(
        'BEGIN:VEVENT',
        `UID:${item.id}`,
        `DTSTART:${item.date.replaceAll('-', '')}T${item.start.replace(':', '')}00`,
        `DTEND:${item.date.replaceAll('-', '')}T${item.end.replace(':', '')}00`,
        `SUMMARY:${item.name.replace(/[\r\n]/g, ' ')}`,
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([lines.join('\r\n')], { type: 'text/calendar' })
    );
    link.download = 'quest9-timetable.ics';
    link.click();
    URL.revokeObjectURL(link.href);
  };
  const loadAdmin = async () => {
    const response = await getStudyAdminOverview();
    setAdmin(response);
  };
  const reviewStudent = async (studentId, nextStatus, options = {}) => {
    try {
      await reviewStudyStudent(studentId, nextStatus, options);
      await loadAdmin();
      setMessage(`Student access ${nextStatus}.`);
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          error.message ||
          'Unable to update student access.'
      );
    }
  };
  const grantTestPlan = async (studentId, planId) => {
    try {
      await grantStudyTestPlan(studentId, planId);
      await loadAdmin();
      setMessage('Test plan granted. No payment was collected.');
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          error.message ||
          'Unable to grant the test plan.'
      );
    }
  };
  const toggleTask = (id) =>
    save({
      ...state,
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      ),
    }).catch((error) =>
      setMessage(error.response?.data?.message || error.message)
    );
  const submitExam = async (exam) => {
    if (savingExam) return false;
    setSavingExam(true);
    try {
      const response = await addStudyExam(exam);
      acceptServerState(response.state);
      setMessage(
        response.state.scheduleWarning || 'Exam added and timetable updated.'
      );
      return true;
    } catch (error) {
      setMessage(error.response?.data?.message || error.message);
      return false;
    } finally {
      setSavingExam(false);
    }
  };
  const addExam = async (event) => {
    event.preventDefault();
    if (!examDraft.subject.trim())
      return setMessage('Enter an exam subject first.');
    if (await submitExam({ ...examDraft, id: `exam-${Date.now()}` }))
      setExamDraft({
        subject: '',
        paper: '',
        date: today(),
        time: '09:00',
        duration: 120,
      });
  };
  const addResource = (event) => {
    event.preventDefault();
    if (!resourceDraft.title.trim())
      return setMessage('Give the resource a title first.');
    const resource = {
      ...resourceDraft,
      id: `resource-${Date.now()}`,
      tags: resourceDraft.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    };
    save({ ...state, resources: [...(state.resources || []), resource] })
      .then(() =>
        setResourceDraft({
          title: '',
          subject: '',
          type: 'link',
          url: '',
          tags: '',
        })
      )
      .catch((error) =>
        setMessage(error.response?.data?.message || error.message)
      );
  };
  const saveAdmin = async (patch = {}) => {
    try {
      const settings = {
        ...(admin?.settings || {}),
        ...(patch.settings || {}),
      };
      if (
        patch.registrationOpen !== undefined ||
        patch.betaCapacity !== undefined ||
        patch.approvalRequired !== undefined
      )
        await setStudyRegistration(
          patch.registrationOpen ?? settings.registrationOpen,
          patch.betaCapacity ?? settings.betaCapacity,
          patch.approvalRequired ?? settings.approvalRequired
        );
      Object.assign(settings, patch.registrationOpen !== undefined ? { registrationOpen: patch.registrationOpen } : {}, patch.betaCapacity !== undefined ? { betaCapacity: patch.betaCapacity } : {}, patch.approvalRequired !== undefined ? { approvalRequired: patch.approvalRequired } : {});
      const response = await updateStudyAdminSettings({
        settings,
        plans:
          patch.plans ||
          Object.fromEntries(
            (admin?.plans || []).map((plan) => [plan.id, plan])
          ),
      });
      setAdmin((current) => ({
        ...current,
        settings: { ...settings, ...response.settings },
        plans: response.plans,
      }));
      onStatusUpdate?.();
      setMessage('Owner settings saved.');
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          error.message ||
          'Unable to save owner settings.'
      );
    }
  };
  useEffect(() => {
    if (section === 'admin' && owner)
      loadAdmin().catch((error) =>
        setMessage(error.response?.data?.message || error.message)
      );
  }, [section, owner]);
  useEffect(() => {
    const keydown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((value) => !value);
      }
      if (event.key === 'Escape') setPaletteOpen(false);
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, []);
  useEffect(() => {
    if (!focusRunning || focusSeconds <= 0) return undefined;
    const timer = window.setInterval(
      () => setFocusSeconds((seconds) => Math.max(0, seconds - 1)),
      1000
    );
    return () => window.clearInterval(timer);
  }, [focusRunning, focusSeconds]);
  if (!state.onboardingComplete)
    return (
      <Onboarding
        state={state}
        curriculum={curriculum}
        onSave={saveOnboarding}
      />
    );
  const navigation = [
    ['home', 'Home', FiHome],
    ['planner', 'Planner', FiCalendar],
    ['study', 'Study', FiBookOpen],
    ['exams', 'Exams', FiFlag],
    ['progress', 'Progress', FiBarChart2],
    ['resources', 'Resources', FiFolder],
    ['settings', 'Settings', FiSettings],
  ];
  const activeTasks = state.tasks.filter((task) => !task.completed);
  const nextTask = activeTasks.filter((task) => task.date >= today()).sort((left, right) =>
    `${left.date}${left.start}`.localeCompare(`${right.date}${right.start}`)
  )[0];
  const nextExam = (state.exams || [])
    .filter((exam) => exam.date >= today())
    .slice()
    .sort((left, right) => `${left.date}${left.time}`.localeCompare(`${right.date}${right.time}`))[0];
  const daysToExam = nextExam ? Math.round((Date.parse(`${nextExam.date}T00:00:00Z`) - Date.parse(`${today()}T00:00:00Z`)) / 86400000) : null;
  const completed = state.tasks.filter((task) => task.completed);
  const heading = {
    home: 'Home',
    planner: 'Planner',
    study: 'Study',
    exams: 'Exams',
    progress: 'Progress',
    resources: 'Resources',
    settings: 'Settings',
    admin: 'Command centre',
  }[section];
  return (
    <div className={`study-workspace v2 ${collapsed ? 'is-collapsed' : ''}`}>
      <aside className="study-nav" aria-label="Study navigation">
        <div className="study-brand">
          <button
            className="study-brand-mark"
            onClick={() => setCollapsed((value) => !value)}
            aria-label="Toggle navigation"
          >
            Q9
          </button>
          <b>Quest 9</b>
        </div>
        <nav>
          {navigation.map(([id, label, Icon]) => (
            <button
              key={id}
              className={section === id ? 'active' : ''}
              aria-current={section === id ? 'page' : undefined}
              aria-label={label}
              title={label}
              onClick={() => setSection(id)}
            >
              <Icon aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
          {owner && (
            <button
              className={section === 'admin' ? 'active' : ''}
              aria-label="Command centre"
              title="Command centre"
              aria-current={section === 'admin' ? 'page' : undefined}
              onClick={() => setSection('admin')}
            >
              <FiShield aria-hidden="true" />
              <span>Command centre</span>
            </button>
          )}
        </nav>
        <div className="study-nav-footer">
          <button
            aria-label="Command menu"
            title="Command menu"
            onClick={() => setPaletteOpen(true)}
          >
            ⌘ <span>Command menu</span>
          </button>
          <Link to="/chats" aria-label="Messages" title="Messages">
            <FiMessageSquare aria-hidden="true" />
            <span>Messages</span>
          </Link>
        </div>
      </aside>
      <main className="study-main">
        <header className="study-heading">
          <div>
            <p className="study-eyebrow">
              {owner ? 'Owner private workspace' : 'Private study workspace'}
            </p>
            <h1>{heading}</h1>
          </div>
          <div className="study-heading-actions">
            <button
              className="study-icon-button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command menu"
            >
              ⌘K
            </button>
            {section !== 'admin' && section !== 'resources' && (
              <button className="study-primary" onClick={regenerate}>
                Generate my week
              </button>
            )}
          </div>
        </header>
        {status?.announcement && <Notice>{status.announcement}</Notice>}
        {message && (
          <Notice error={/overlap|unable|invalid|error/i.test(message)}>
            {message}
          </Notice>
        )}
        {section === 'home' && (
          <>
            <section className="study-home-hero">
              <div>
                <p>
                  {new Intl.DateTimeFormat(undefined, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  }).format(new Date())}
                </p>
                <h2>
                  {nextTask ? nextTask.title : 'Your week is ready to shape.'}
                </h2>
                <span>
                  {nextTask
                    ? `${nextTask.date} · ${nextTask.start}–${nextTask.end}`
                    : 'Set your subjects and protected commitments, then generate a realistic plan.'}
                </span>
                <div>
                  <button
                    className="study-primary"
                    onClick={() =>
                      nextTask ? setSection('study') : setSection('planner')
                    }
                  >
                    {nextTask ? 'Continue studying' : 'Open planner'}
                  </button>
                  <button
                    className="study-secondary"
                    onClick={() => setSection('planner')}
                  >
                    View schedule
                  </button>
                </div>
              </div>
              <aside>
                <b>
                  {completed.length}/{state.tasks.length || 0}
                </b>
                <span>sessions completed</span>
              </aside>
            </section>
            <section className="study-stat-grid">
              <article>
                <span>Planned this week</span>
                <b>
                  {
                    activeTasks.filter(
                      (task) =>
                        task.date >= today() && task.date <= addDays(today(), 6)
                    ).length
                  }
                </b>
              </article>
              <article>
                <span>Study time</span>
                <b>
                  {Math.round(
                    ((state.progress?.studyMinutes ||
                      completed.reduce(
                        (total, task) => total + Number(task.duration || 0),
                        0
                      )) /
                      60) *
                      10
                  ) / 10}
                  h
                </b>
              </article>
              <article>
                <span>Fixed commitments</span>
                <b>{state.commitments.filter((item) => item.fixed).length}</b>
              </article>
              <article>
                <span>Exam countdown</span>
                <b>
                  {nextExam
                    ? `${daysToExam} ${daysToExam === 1 ? 'day' : 'days'}`
                    : 'Add exam'}
                </b>
                {nextExam && <small>{nextExam.subject} · {nextExam.paper || 'Exam'}</small>}
              </article>
            </section>
            <section className="study-grid">
              <article className="study-card">
                <h2>Recommended next step</h2>
                <p>
                  {nextTask?.objective ||
                    'Complete onboarding and add your non-negotiable commitments first.'}
                </p>
                <button
                  className="study-secondary"
                  onClick={() => setSection(nextTask ? 'study' : 'settings')}
                >
                  {nextTask ? 'Open study session' : 'Finish setup'}
                </button>
              </article>
              <article className="study-card">
                <h2>Recent results</h2>
                <p>
                  {state.progress?.attempts?.length
                    ? `${state.progress.attempts.length} recorded practice attempts.`
                    : 'No assessed attempts are recorded in this workspace yet.'}
                </p>
                <button
                  className="study-secondary"
                  onClick={() => setSection('progress')}
                >
                  View progress
                </button>
              </article>
            </section>
          </>
        )}
        {section === 'planner' && (
          <>
            <div className="study-tabs">
              {['day', 'week', 'month'].map((item) => (
                <button
                  key={item}
                  className={view === item ? 'active' : ''}
                  onClick={() => setView(item)}
                >
                  {item}
                </button>
              ))}
              <button onClick={() => setEditing(emptyCommitment(anchor))}>
                + Add commitment
              </button>
              <button onClick={exportIcs}>Export ICS</button>
            </div>
            {editing && (
              <CommitmentForm
                curriculum={curriculum}
                initial={editing}
                onSubmit={processCommitment}
                onCancel={() => setEditing(null)}
              />
            )}
            <Calendar
              state={state}
              view={view}
              anchor={anchor}
              onAnchor={setAnchor}
              onEdit={setEditing}
              onTaskDrop={(value) => {
                if (value?.task) setDragged(value.task);
                else if (dragged) {
                  const tasks = state.tasks.map((task) =>
                    task.id === dragged.id ? { ...task, date: value } : task
                  );
                  save({ ...state, tasks }).catch((error) =>
                    setMessage(error.response?.data?.message || error.message)
                  );
                  setDragged(null);
                }
              }}
            />
            <section className="study-card">
              <h2>Protected commitments</h2>
              <p>
                Fixed commitments and their travel/preparation buffers are never
                overwritten by automatic revision scheduling.
              </p>
              {state.commitments.length ? (
                state.commitments.map((item) => (
                  <div className="study-list-item" key={item.id}>
                    <span style={{ background: item.color }}></span>
                    <div>
                      <b>{item.name}</b>
                      <small>
                        {item.category} · {item.recurrence} ·{' '}
                        {item.fixed ? 'protected' : 'flexible'}
                      </small>
                    </div>
                    <button onClick={() => setEditing(item)}>Edit</button>
                    <button
                      onClick={() =>
                        cancelStudyOccurrence(item.id, anchor)
                          .then((response) => {
                            acceptServerState(response.state);
                            setMessage(`Cancelled ${formatDay(anchor)} only.`);
                          })
                          .catch((error) =>
                            setMessage(
                              error.response?.data?.message || error.message
                            )
                          )
                      }
                    >
                      Cancel today
                    </button>
                    <button
                      className="danger"
                      onClick={() =>
                        deleteStudyCommitment(item.id)
                          .then((response) => acceptServerState(response.state))
                          .catch((error) =>
                            setMessage(
                              error.response?.data?.message || error.message
                            )
                          )
                      }
                    >
                      Delete
                    </button>
                  </div>
                ))
              ) : (
                <p>
                  No commitments yet. Add school, sleep, meals and tuition
                  before generating revision.
                </p>
              )}
            </section>
          </>
        )}
        {section === 'study' && (
          <>
            <div className="study-tabs">
              <button
                className={studyView === 'focus' ? 'active' : ''}
                onClick={() => setStudyView('focus')}
              >
                Focus
              </button>
              <button
                className={studyView === 'science' ? 'active' : ''}
                disabled={!status?.membership?.features?.science}
                onClick={() => setStudyView('science')}
              >
                Science Revision
              </button>
              <button
                className={studyView === 'economics' ? 'active' : ''}
                disabled={!status?.membership?.features?.economics}
                onClick={() => setStudyView('economics')}
              >
                Economics practice
              </button>
              <button
                className={studyView === 'subject' && selectedSubject === 'History' ? 'active' : ''}
                onClick={() => { setSelectedSubject('History'); setStudyView('subject'); }}
              >
                History practice
              </button>
              <button
                className={studyView === 'subject' && selectedSubject === 'Computer Science' ? 'active' : ''}
                onClick={() => { setSelectedSubject('Computer Science'); setStudyView('subject'); }}
              >
                Computer Science
              </button>
              {!status?.membership?.features?.science && (
                <small>
                  Science Revision is included with Pro or complimentary access.
                </small>
              )}
            </div>
            {studyView === 'subject' ? (
              <SubjectWorkspace
                key={selectedSubject}
                subject={selectedSubject}
                curriculum={curriculum}
                topicProgress={state.revisionProgress?.topics || {}}
                excludedUnitIds={state.profile.excludedUnitIds || []}
                onPathwaySelect={async (selectedId, unitIds) => {
                  await save({ ...state, profile: { ...state.profile, ...(selectedSubject === 'Chinese' ? { chinesePathwayId: selectedId } : {}), excludedUnitIds: [...(state.profile.excludedUnitIds || []).filter((id) => !unitIds.includes(id)), ...unitIds.filter((id) => id !== selectedId)] } });
                }}
                historySession={historyDraft.current || state.revisionProgress?.historySession || null}
                onSaveHistorySession={saveHistorySession}
                onHistoryDraft={keepHistoryDraft}
                getHistoryDraft={getHistoryDraft}
                historySavedAt={historyAcknowledged.current}
                historySaveError={historySaveError}
                historyWorkshopDrafts={workshopDraft.current}
                onSaveHistoryWorkshop={saveHistoryWorkshop}
                historyMock={mockDraft.current}
                historyMockArchive={state.revisionProgress?.historyMockArchive || []}
                onSaveHistoryMock={saveHistoryMock}
                historyAiAttempts={state.revisionProgress?.historyAiAttempts || []}
                onMarkHistoryAnswer={async(request)=>{const response=await markStudyHistoryAnswer(request);acceptServerState(response.state);return response;}}
                historyPpqDrafts={ppqDraft.current}
                onSaveHistoryPpq={saveHistoryPpq}
                historyPpqAttempts={state.revisionProgress?.historyPpqAttempts || []}
                onSubmitHistoryPpq={async(attempt)=>{const response=await submitStudyHistoryPpq(attempt);acceptServerState(response.state);}}
                onTopicStatus={async (id, value) => {
                  const response = await updateStudyTopicProgress(id, value);
                  acceptServerState(response.state);
                }}
                onBack={() => setStudyView('focus')}
              />
            ) : studyView === 'science' ? (
              <ScienceWorkspace
                state={state}
                onProgress={(scienceProgress, serverState) =>
                  owner ? setState((current) => ({ ...current, scienceProgress })) : acceptServerState(serverState)
                }
              />
            ) : studyView === 'economics' ? (
              <EconomicsWorkspace
                state={state}
                draftStorageKey={`quest9-economics-active-session-v1:${accountId}`}
                onProgress={(economicsPractice, serverState) =>
                  owner ? setState((current) => ({ ...current, economicsPractice })) : acceptServerState(serverState)
                }
              />
            ) : (
              <>
                <section className="study-grid">
                  <article className="study-card">
                    <p className="study-eyebrow">Focus mode</p>
                    <h2>{nextTask?.title || 'No scheduled task'}</h2>
                    <p>
                      {nextTask?.activity ||
                        'Generate your timetable or choose a subject workspace.'}
                    </p>
                    <div className="study-focus-time">
                      {String(Math.floor(focusSeconds / 60)).padStart(2, '0')}:
                      {String(focusSeconds % 60).padStart(2, '0')}
                    </div>
                    <button
                      className="study-primary"
                      onClick={() => setFocusRunning((running) => !running)}
                    >
                      {focusRunning ? 'Pause timer' : 'Start focus timer'}
                    </button>
                    <button
                      className="study-secondary"
                      onClick={() => {
                        setFocusRunning(false);
                        setFocusSeconds(25 * 60);
                      }}
                    >
                      Reset
                    </button>
                  </article>
                  <article className="study-card">
                    <h2>Upcoming sessions</h2>
                    {activeTasks.slice(0, 5).map((task) => (
                      <button
                        className="study-task-row"
                        key={task.id}
                        onClick={() => toggleTask(task.id)}
                      >
                        <span>
                          <b>{task.title}</b>
                          <small>
                            {task.date} · {task.start} · {task.duration} min
                          </small>
                        </span>
                        <i>Mark done</i>
                      </button>
                    ))}
                    {!activeTasks.length && <p>No sessions yet.</p>}
                  </article>
                </section>
                <section className="study-card">
                  <h2>Subject workspaces</h2>
                  <p>
                    Interactive resources are only labelled as available when
                    they exist in your private workspace; planned independent
                    study remains distinct.
                  </p>
                  <div className="study-subject-workspaces">
                    {state.profile.subjects.map((subject) => (
                      <button
                        key={subject}
                        onClick={() => {
                          if (
                            subject === 'Economics' &&
                            status?.membership?.features?.economics
                          ) {
                            setStudyView('economics');
                            return;
                          }
                          if (
                            ['Biology', 'Chemistry', 'Physics'].includes(
                              subject
                            ) &&
                            status?.membership?.features?.science
                          ) {
                            setStudyView('science');
                            return;
                          }
                          setSelectedSubject(subject);
                          setStudyView('subject');
                        }}
                      >
                        <b>{subject}</b>
                        <span>
                          {
                            state.tasks.filter(
                              (task) =>
                                task.subject === subject && !task.completed
                            ).length
                          }{' '}
                          upcoming sessions
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              </>
            )}
          </>
        )}
        {section === 'exams' && (
          <>
            <MockPreparation
              exams={state.exams || []}
              subjects={state.profile.subjects}
              tasks={state.tasks}
              currentDate={today()}
              onOpenPlanner={() => setSection('planner')}
              onOpenSubject={(subject) => {
                setSection('study');
                if (subject === 'Economics' && status?.membership?.features?.economics) setStudyView('economics');
                else if (['Biology', 'Chemistry', 'Physics'].includes(subject) && status?.membership?.features?.science) setStudyView('science');
                else { setSelectedSubject(subject); setStudyView('subject'); }
              }}
            />
            <section className="study-grid">
              <section className="study-card">
                <h2>School mock papers</h2>
                <p>
                  Selected papers from the January 2027 school timetable.
                  Confirm your own entry with school before adding them.
                </p>
                {verifiedMockExams
                  .filter((exam) =>
                    state.profile.subjects.includes(exam.subject)
                  )
                  .map((exam) => {
                    const added = state.exams.some(
                      (item) => item.id === exam.id
                    );
                    return (
                      <div className="study-list-item" key={exam.id}>
                        <div>
                          <b>
                            {exam.subject} · {exam.paper}
                          </b>
                          <small>
                            {exam.date} · {exam.time} · {exam.duration} min
                          </small>
                        </div>
                        <button
                          className="study-secondary"
                          disabled={added || savingExam}
                          onClick={() => submitExam(exam)}
                        >
                          {added ? 'Added' : 'Add to my exams'}
                        </button>
                      </div>
                    );
                  })}
                {!verifiedMockExams.some((exam) =>
                  state.profile.subjects.includes(exam.subject)
                ) && (
                  <p>
                    No verified papers are available for your selected subjects
                    yet.
                  </p>
                )}
              </section>
              <section className="study-card">
                <h2>Exam schedule</h2>
                <form className="study-form-grid" onSubmit={addExam}>
                  <label>
                    Subject
                    <input
                      list="study-curriculum-subjects"
                      value={examDraft.subject}
                      onChange={(event) =>
                        setExamDraft({
                          ...examDraft,
                          subject: event.target.value,
                        })
                      }
                    />
                    <datalist id="study-curriculum-subjects">
                      {state.profile.subjects.map((subject) => (
                        <option key={subject} value={subject} />
                      ))}
                    </datalist>
                    <small>Select one of your chosen subjects.</small>
                  </label>
                  <label>
                    Paper or assessment
                    <input
                      value={examDraft.paper}
                      onChange={(event) =>
                        setExamDraft({
                          ...examDraft,
                          paper: event.target.value,
                        })
                      }
                    />
                  </label>
                  <label>
                    Date
                    <input
                      type="date"
                      value={examDraft.date}
                      onChange={(event) =>
                        setExamDraft({ ...examDraft, date: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    Time
                    <input
                      type="time"
                      value={examDraft.time}
                      onChange={(event) =>
                        setExamDraft({ ...examDraft, time: event.target.value })
                      }
                    />
                  </label>
                  <label>
                    Duration (minutes)
                    <input
                      type="number"
                      min="15"
                      max="480"
                      value={examDraft.duration}
                      onChange={(event) =>
                        setExamDraft({
                          ...examDraft,
                          duration: Number(event.target.value),
                        })
                      }
                    />
                  </label>
                  <button className="study-primary" disabled={savingExam}>
                    {savingExam ? 'Saving…' : 'Add exam'}
                  </button>
                </form>
                {(state.exams || []).map((exam) => (
                  <div className="study-list-item" key={exam.id}>
                    <div>
                      <b>{exam.subject}</b>
                      <small>
                        {exam.paper || 'Assessment'} · {exam.date} {exam.time}
                      </small>
                    </div>
                    <button
                      className="danger"
                      onClick={() =>
                        save({
                          ...state,
                          exams: state.exams.filter(
                            (item) => item.id !== exam.id
                          ),
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </section>
              <section className="study-card">
                <h2>Mock exams</h2>
                <p>
                  {status?.membership?.features?.mocks
                    ? 'Available original assessment modules appear here when they are installed for your selected subjects.'
                    : 'Mock examinations are a Pro feature. Existing personal planning remains available on Free.'}
                </p>
                <button
                  className="study-secondary"
                  disabled={!status?.membership?.features?.mocks}
                  onClick={() => {
                    setSection('study');
                    setStudyView('focus');
                  }}
                >
                  Open study tools
                </button>
                <small>
                  There are no fabricated grades or mocked assessment results in
                  this workspace.
                </small>
              </section>
            </section>
          </>
        )}
        {section === 'progress' && (
          <>
            <section className="study-card">
              <h2>Progress & readiness</h2>
              <p>
                Readiness is based on recorded sessions and assessment evidence.
                Repeated work is never counted as new mastery.
              </p>
              {state.profile.subjects.map((subject) => {
                const done = state.tasks.filter(
                  (task) => task.subject === subject && task.completed
                ).length;
                const total = state.tasks.filter(
                  (task) => task.subject === subject
                ).length;
                return (
                  <div className="study-progress" key={subject}>
                    <label>
                      {subject}
                      <small>
                        {total
                          ? `${done}/${total} planned sessions completed`
                          : 'No plan generated'}
                      </small>
                    </label>
                    <div>
                      <i
                        style={{
                          width: `${total ? Math.round((done / total) * 100) : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </section>
            <section className="study-grid">
              <article className="study-card">
                <h2>Science evidence</h2>
                <p>
                  {(state.scienceProgress?.attempts || []).length} marked
                  science responses across{' '}
                  {
                    new Set(
                      (state.scienceProgress?.attempts || []).map(
                        (attempt) => attempt.topicId
                      )
                    ).size
                  }{' '}
                  topics.
                </p>
                <button
                  className="study-secondary"
                  disabled={!status?.membership?.features?.science}
                  onClick={() => {
                    setSection('study');
                    setStudyView('science');
                  }}
                >
                  Review science evidence
                </button>
              </article>
              <article className="study-card">
                <h2>Economics evidence</h2>
                <p>
                  {(state.economicsPractice?.attempts || []).length} marked
                  Paper 1 responses across{' '}
                  {(state.economicsPractice?.sessions || []).length} saved
                  sessions.
                </p>
                <button
                  className="study-secondary"
                  disabled={!status?.membership?.features?.economics}
                  onClick={() => {
                    setSection('study');
                    setStudyView('economics');
                  }}
                >
                  Review Economics practice
                </button>
              </article>
            </section>
          </>
        )}
        {section === 'resources' && (
          <section className="study-grid">
            <article className="study-card">
              <h2>Personal resource library</h2>
              <p>
                Links and local-device references are private to this workspace.
                Large PDFs are not uploaded by this form.
              </p>
              <form className="study-form-grid" onSubmit={addResource}>
                <label>
                  Title
                  <input
                    value={resourceDraft.title}
                    onChange={(event) =>
                      setResourceDraft({
                        ...resourceDraft,
                        title: event.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  Subject
                  <input
                    value={resourceDraft.subject}
                    onChange={(event) =>
                      setResourceDraft({
                        ...resourceDraft,
                        subject: event.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  Type
                  <select
                    value={resourceDraft.type}
                    onChange={(event) =>
                      setResourceDraft({
                        ...resourceDraft,
                        type: event.target.value,
                      })
                    }
                  >
                    <option value="link">Link</option>
                    <option value="note">Note</option>
                    <option value="local_pdf">Local PDF reference</option>
                  </select>
                </label>
                <label>
                  Link or local reference
                  <input
                    value={resourceDraft.url}
                    onChange={(event) =>
                      setResourceDraft({
                        ...resourceDraft,
                        url: event.target.value,
                      })
                    }
                  />
                </label>
                <label>
                  Tags
                  <input
                    value={resourceDraft.tags}
                    onChange={(event) =>
                      setResourceDraft({
                        ...resourceDraft,
                        tags: event.target.value,
                      })
                    }
                    placeholder="comma separated"
                  />
                </label>
                <button className="study-primary">Save resource</button>
              </form>
            </article>
            <article className="study-card">
              <h2>Your resources</h2>
              {(state.resources || []).map((resource) => (
                <div className="study-list-item" key={resource.id}>
                  <div>
                    <b>{resource.title}</b>
                    <small>
                      {resource.subject || 'No subject'} · {resource.type}
                      {resource.tags?.length
                        ? ` · ${resource.tags.join(', ')}`
                        : ''}
                    </small>
                  </div>
                  {resource.type === 'link' && resource.url ? (
                    <a href={resource.url} target="_blank" rel="noreferrer">
                      Open
                    </a>
                  ) : (
                    <button
                      onClick={() =>
                        navigator.clipboard?.writeText(resource.url || '')
                      }
                    >
                      Copy reference
                    </button>
                  )}
                  <button
                    className="danger"
                    onClick={() =>
                      save({
                        ...state,
                        resources: state.resources.filter(
                          (item) => item.id !== resource.id
                        ),
                      })
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
              {!(state.resources || []).length && (
                <p>No personal resources saved yet.</p>
              )}
            </article>
          </section>
        )}
        {section === 'settings' && (
          <>
            <ProfileRanges state={state} onSave={save} />
            <section className="study-card">
              <h2>Study preferences</h2>
              <p>
                Availability and workload caps are used by the planner; changing
                them never deletes completed work.
              </p>
              <div className="study-form-grid">
                <label>
                  Daily cap
                  <input
                    type="number"
                    min="20"
                    max="600"
                    value={state.settings.maximumDailyMinutes}
                    onChange={(event) =>
                      save({
                        ...state,
                        settings: {
                          ...state.settings,
                          maximumDailyMinutes: Number(event.target.value),
                        },
                      })
                    }
                  />
                </label>
                <label>
                  Available from
                  <input
                    type="time"
                    value={state.settings.preferredStart}
                    onChange={(event) =>
                      save({
                        ...state,
                        settings: {
                          ...state.settings,
                          preferredStart: event.target.value,
                        },
                      })
                    }
                  />
                </label>
                <label>
                  Available until
                  <input
                    type="time"
                    value={state.settings.preferredEnd}
                    onChange={(event) =>
                      save({
                        ...state,
                        settings: {
                          ...state.settings,
                          preferredEnd: event.target.value,
                        },
                      })
                    }
                  />
                </label>
              </div>
            </section>
          </>
        )}
        {section === 'admin' && (
          <section className="study-admin">
            <section className="study-stat-grid">
              {[
                ['Approved students', admin?.metrics?.approvedStudents],
                ['Pending approval', admin?.metrics?.pendingStudents],
                ['Paid subscriptions', admin?.metrics?.activeSubscriptions],
                [
                  'Recorded revenue',
                  `S$${Number(admin?.metrics?.totalRevenue || 0).toFixed(2)}`,
                ],
              ].map(([label, value]) => (
                <article key={label}>
                  <span>{label}</span>
                  <b>{value ?? '—'}</b>
                </article>
              ))}
            </section>
            <section className="study-card">
              <h2>Student management</h2>
              <p>
                Schedules and private resources are not visible here. Access
                decisions take effect on the next protected API request.
              </p>
              {(admin?.students || []).map((student) => (
                <div
                  className="study-list-item study-admin-student"
                  key={student.id}
                >
                  <div>
                    <b>{student.name}</b>
                    <small>
                      {student.email} · {student.status} · {student.planId} ·{' '}
                      {student.role}
                    </small>
                  </div>
                  <select
                    defaultValue={student.planId}
                    onChange={(event) =>
                      reviewStudent(student.id, student.status, {
                        planId: event.target.value,
                      })
                    }
                  >
                    {(admin?.plans || []).map((plan) => (
                      <option key={plan.id} value={plan.id}>
                        {plan.name}
                      </option>
                    ))}
                  </select>
                  <select
                    defaultValue={student.role}
                    onChange={(event) =>
                      reviewStudent(student.id, student.status, {
                        role: event.target.value,
                      })
                    }
                  >
                    <option value="student">Student</option>
                    <option value="administrator">Administrator</option>
                    <option value="content_manager">Content manager</option>
                    <option value="support_moderator">Support moderator</option>
                  </select>
                  {['approved', 'rejected', 'suspended', 'revoked'].map(
                    (nextStatus) => (
                      <button
                        key={nextStatus}
                        disabled={student.status === nextStatus}
                        onClick={() => reviewStudent(student.id, nextStatus)}
                      >
                        {nextStatus}
                      </button>
                    )
                  )}
                  {admin?.settings?.billingMode === 'test' &&
                    student.status === 'approved' && (
                      <button
                        className="study-secondary"
                        onClick={() => grantTestPlan(student.id, 'pro_monthly')}
                      >
                        Grant test Pro
                      </button>
                    )}
                </div>
              ))}
            </section>
            <section className="study-grid">
              <article className="study-card">
                <h2>Private beta controls</h2>
                <label className="study-check">
                  <input
                    type="checkbox"
                    checked={Boolean(admin?.settings?.registrationOpen)}
                    onChange={(event) =>
                      saveAdmin({
                        registrationOpen: event.target.checked,
                        betaCapacity: admin?.settings?.betaCapacity,
                      })
                    }
                  />
                  Registration open
                </label>
                <label className="study-check">
                  <input type="checkbox" checked={admin?.settings?.approvalRequired !== false} onChange={(event) => saveAdmin({ approvalRequired: event.target.checked })} />
                  Require owner approval for new students
                </label>
                <p>When off, new students join automatically if a beta seat is available. Existing decisions remain unchanged.</p>
                <label>
                  Approved seats
                  <input
                    type="number"
                    min="5"
                    max="10"
                    value={admin?.settings?.betaCapacity || 5}
                    onChange={(event) =>
                      saveAdmin({
                        registrationOpen: admin?.settings?.registrationOpen,
                        betaCapacity: Number(event.target.value),
                      })
                    }
                  />
                </label>
                <label className="study-check">
                  <input
                    type="checkbox"
                    checked={Boolean(admin?.settings?.maintenanceMode)}
                    onChange={(event) =>
                      saveAdmin({
                        settings: { maintenanceMode: event.target.checked },
                      })
                    }
                  />
                  Maintenance mode
                </label>
                <label>
                  Announcement
                  <textarea
                    value={admin?.settings?.announcement || ''}
                    onChange={(event) =>
                      setAdmin((current) => ({
                        ...current,
                        settings: {
                          ...current.settings,
                          announcement: event.target.value,
                        },
                      }))
                    }
                    onBlur={() =>
                      saveAdmin({
                        settings: {
                          announcement: admin?.settings?.announcement || '',
                        },
                      })
                    }
                  />
                </label>
              </article>
              <article className="study-card">
                <h2>History AI examiner</h2>
                <p>Disabled by default. Server configuration and free-plan confirmation are also required. Request limits do not guarantee zero provider charges.</p>
                <label className="study-check"><input type="checkbox" checked={admin?.settings?.examiner?.enabled === true} onChange={(event)=>saveAdmin({settings:{examiner:{...admin.settings.examiner,enabled:event.target.checked}}})} /> Enable automatic marking</label>
                <label>Providers<select value={admin?.settings?.examiner?.providers || 'cloudflare-first'} onChange={(event)=>saveAdmin({settings:{examiner:{...admin.settings.examiner,providers:event.target.value}}})}><option value="cloudflare-first">Cloudflare, then Groq</option><option value="groq-first">Groq, then Cloudflare</option><option value="cloudflare-only">Cloudflare only</option><option value="groq-only">Groq only</option></select></label>
                <label>Daily provider calls (maximum 20)<select value={admin?.settings?.examiner?.dailyLimit || 20} onChange={(event)=>saveAdmin({settings:{examiner:{...admin.settings.examiner,dailyLimit:Number(event.target.value)}}})}>{Array.from({length:20},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label>
                <label>Daily calls per student (maximum 5)<select value={admin?.settings?.examiner?.perStudent || 5} onChange={(event)=>saveAdmin({settings:{examiner:{...admin.settings.examiner,perStudent:Number(event.target.value)}}})}>{Array.from({length:5},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select></label>
                <p>Choose approved accounts. The owner always has access when marking is enabled.</p>
                {(admin?.students || []).filter(student=>student.status==='approved').map(student=><label className="study-check" key={student.id}><input type="checkbox" checked={(admin?.settings?.examiner?.allowedUsers || []).includes(student.id)} onChange={event=>{const selected=admin.settings.examiner.allowedUsers || []; const allowedUsers=event.target.checked?[...selected,student.id]:selected.filter(id=>id!==student.id); saveAdmin({settings:{examiner:{...admin.settings.examiner,allowedUsers}}});}} /> {student.name} ({student.email})</label>)}
              </article>
              <article className="study-card">
                <h2>Plans & entitlements</h2>
                <p>
                  Test billing never contacts a payment provider or charges a
                  card. It only lets the owner verify subscriptions locally.
                </p>
                <label className="study-check">
                  <input
                    type="checkbox"
                    checked={admin?.settings?.billingMode === 'test'}
                    onChange={(event) =>
                      saveAdmin({
                        settings: {
                          billingMode: event.target.checked
                            ? 'test'
                            : 'test_disabled',
                        },
                      })
                    }
                  />
                  Enable owner-only test billing
                </label>
                {(admin?.plans || []).map((plan) => (
                  <details key={plan.id}>
                    <summary>
                      {plan.name} ·{' '}
                      {plan.id === 'free' ? 'Free' : `S$${plan.price}`}
                    </summary>
                    <label className="study-check">
                      <input
                        type="checkbox"
                        checked={Boolean(plan.enabled)}
                        onChange={(event) =>
                          saveAdmin({
                            plans: {
                              [plan.id]: {
                                ...plan,
                                enabled: event.target.checked,
                              },
                            },
                          })
                        }
                      />
                      Available
                    </label>
                    {Object.keys(plan.features || {}).map((feature) => (
                      <label className="study-check" key={feature}>
                        <input
                          type="checkbox"
                          checked={Boolean(plan.features[feature])}
                          onChange={(event) =>
                            saveAdmin({
                              plans: {
                                [plan.id]: {
                                  ...plan,
                                  features: {
                                    ...plan.features,
                                    [feature]: event.target.checked,
                                  },
                                },
                              },
                            })
                          }
                        />
                        {feature}
                      </label>
                    ))}
                  </details>
                ))}
              </article>
            </section>
            <section className="study-grid">
              <article className="study-card">
                <h2>Feedback inbox</h2>
                {(admin?.feedback || []).map((item) => (
                  <div className="study-list-item" key={item.id}>
                    <div>
                      <b>{item.type}</b>
                      <small>{item.createdAt}</small>
                      <p>{item.message}</p>
                    </div>
                  </div>
                ))}
                {!(admin?.feedback || []).length && <p>No feedback yet.</p>}
              </article>
              <article className="study-card">
                <h2>Audit activity</h2>
                {(admin?.audit || []).slice(0, 12).map((entry, index) => (
                  <p key={`${entry.at}-${index}`}>
                    <b>{entry.action}</b>
                    <small> · {entry.at}</small>
                  </p>
                ))}
                {!(admin?.audit || []).length && (
                  <p>No owner actions recorded yet.</p>
                )}
              </article>
            </section>
          </section>
        )}
        {paletteOpen && (
          <div
            className="study-command-backdrop"
            role="presentation"
            onMouseDown={() => setPaletteOpen(false)}
          >
            <section
              className="study-command"
              role="dialog"
              aria-modal="true"
              aria-label="Command menu"
              onMouseDown={(event) => event.stopPropagation()}
            >
              <input
                autoFocus
                placeholder="Jump to a section…"
                aria-label="Search commands"
              />
              {navigation
                .concat(owner ? [['admin', 'Command centre']] : [])
                .map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => {
                      setSection(id);
                      setPaletteOpen(false);
                    }}
                  >
                    {label}
                    <small>Open</small>
                  </button>
                ))}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}

export default function StudyPlatform() {
  const [status, setStatus] = useState(null);
  const [publicInfo, setPublicInfo] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    if (!token()) {
      getStudyPublic()
        .then(setPublicInfo)
        .catch(() => setPublicInfo({ plans: [], registrationOpen: false }));
      setStatus({ unauthenticated: true });
      return undefined;
    }
    studyStatus()
      .then(setStatus)
      .catch((issue) =>
        setError(
          issue.response?.data?.message || 'Unable to reach the Study Platform.'
        )
      );
    return undefined;
  }, []);
  useEffect(() => {
    if (status?.membership?.status === 'approved')
      getStudyWorkspace()
        .then(setWorkspace)
        .catch((issue) =>
          setError(issue.response?.data?.message || issue.message)
        );
  }, [status]);
  if (error)
    return (
      <div className="study-page">
        <Notice error>{error}</Notice>
        <Link to="/study/login">Study Platform sign in</Link>
      </div>
    );
  if (!status)
    return (
      <div className="study-page study-loading" role="status">
        <span className="study-loading-spinner" aria-hidden="true" />
        Loading your private study workspace...
      </div>
    );
  if (status.unauthenticated)
    return (
      <div className="study-page study-landing study-access-state">
        <p className="study-eyebrow">Quest 9 · Private beta</p>
        <h1>Your study workspace, organised.</h1>
        <p>
          Plan focused revision around protected commitments, then track real
          progress in one private place.
        </p>
        <div className="study-actions">
          <Link className="study-primary" to="/study/login">
            Sign in
          </Link>
          <Link className="study-secondary" to="/study/register">
            Request access
          </Link>
        </div>
        {publicInfo?.announcement && <Notice>{publicInfo.announcement}</Notice>}
        <section className="study-plan-grid" aria-label="Study plans">
          {(publicInfo?.plans || []).map((plan) => (
            <article className="study-card" key={plan.id}>
              <p className="study-eyebrow">{plan.name}</p>
              <h2>
                {plan.price ? `S$${Number(plan.price).toFixed(2)}` : 'Free'}
              </h2>
              <p>{plan.description}</p>
              <small>
                {Object.entries(plan.features || {})
                  .filter(([, enabled]) => enabled)
                  .map(([feature]) => feature.replace(/([A-Z])/g, ' $1'))
                  .slice(0, 4)
                  .join(' · ')}
              </small>
            </article>
          ))}
        </section>
        {publicInfo?.billingMode === 'test' && (
          <small>
            Billing is in owner-only test mode. No payments are taken.
          </small>
        )}
      </div>
    );
  if (!status.membership)
    return (
      <div className="study-page study-landing study-access-state">
        <p className="study-eyebrow">Private beta</p>
        <h1>{status.approvalRequired === false ? 'Join your workspace.' : 'Request your workspace.'}</h1>
        <p>
          Your timetable and revision progress remain private to your account.
        </p>
        <button
          className="study-primary"
          onClick={() =>
            requestStudyAccess()
              .then((result) => {
                setStatus({ ...status, membership: result.membership });
                navigate(result.membership?.status === 'approved' ? '/study' : '/study/pending');
              })
              .catch((issue) =>
                setError(issue.response?.data?.message || issue.message)
              )
          }
        >
          {status.approvalRequired === false ? 'Join Study Platform' : 'Request access'}
        </button>
      </div>
    );
  if (status.membership.status !== 'approved')
    return (
      <div className="study-page study-landing study-access-state">
        <p className="study-eyebrow">Application {status.membership.status}</p>
        <h1>Your request is being reviewed.</h1>
        <p>We will enable your study workspace once access is approved.</p>
        <Link className="study-secondary" to="/chats">
          Return to messages
        </Link>
      </div>
    );
  if (!workspace)
    return (
      <div className="study-page study-loading" role="status">
        <span className="study-loading-spinner" aria-hidden="true" />
        Loading your private study workspace...
      </div>
    );
  return (
    <div className="study-page">
      <Workspace
        initial={workspace?.state}
        curriculum={workspace?.curriculum}
        owner={status.owner}
        status={status}
        onStatusUpdate={() => studyStatus().then(setStatus)}
      />
      <FeedbackButton />
    </div>
  );
}
