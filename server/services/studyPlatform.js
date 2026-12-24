import { randomUUID } from 'crypto';
import {
  defaultScienceProgress,
  mergeScienceProgress,
} from './scienceRevision.js';

const at = (hour, minute = 0) =>
  `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
const today = (now = new Date()) => now.toISOString().slice(0, 10);
const addDays = (date, amount) => {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + amount);
  return value.toISOString().slice(0, 10);
};
const weekday = (date) => new Date(`${date}T12:00:00Z`).getUTCDay();
const minutes = (value) => {
  const [hour, minute] = String(value || '')
    .split(':')
    .map(Number);
  return Number.isInteger(hour) &&
    Number.isInteger(minute) &&
    hour >= 0 &&
    hour < 24 &&
    minute >= 0 &&
    minute < 60
    ? hour * 60 + minute
    : NaN;
};
const time = (value) =>
  `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
const clamp = (value, lower, upper, fallback = lower) =>
  Math.max(
    lower,
    Math.min(upper, Number.isFinite(Number(value)) ? Number(value) : fallback)
  );
const slug = (value) =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const COMMITMENT_CATEGORIES = Object.freeze([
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
]);

const units = (subject, names) => ({
  subject,
  units: names.map((name, index) => ({
    id: `${slug(subject)}-${index + 1}`,
    name,
  })),
});
export const AW4_MOCK_CURRICULUM = Object.freeze({
  id: 'aw4-mock-2026-v1',
  version: 1,
  title: 'Year 11 Assessment Window 4 mock coverage',
  source: 'AW4 Mock topic list 1.pdf',
  editable: true,
  notice:
    'School-specific mock coverage. It is not a complete official syllabus.',
  subjects: [
    units('Biology', [
      'Year 10 and Year 11 content through the end of 11.2 CH',
    ]),
    units('Chemistry', [
      'IC - Introductory Chemistry',
      'SB - Structure and Bonding',
      'OC - Organic Chemistry',
      'QA - Quantitative and Analytical',
      'RR - Rates of Reaction',
      'AA - Acids and Alkalis',
      'FAQ - Further Analytical and Quantitative',
      'TE - Thermochemistry',
    ]),
    units('Physics', [
      'Heat transfers',
      'Waves',
      'Forces and Motion',
      'Circuit Electricity',
      'Work, energy and power',
      'Forces and shape',
      'Radioactivity',
      'Solids, liquids and gases',
      'Electromagnetism',
    ]),
    units('Economics', [
      'The basic economic problem',
      'The allocation of resources',
      'Microeconomic decision makers',
      'Government and the Macroeconomy',
      'Economic Development',
    ]),
    units('Mathematics', [
      'Units 1-13',
      'Alternative: Units 1-21 excluding Vectors (Unit 18)',
    ]),
    units('Further Mathematics', [
      'Units 1-14 excluding Matrices, Factor Theorem and Harder Algebraic Proof',
    ]),
    units('Computer Science', [
      'Paper 1: Number Systems',
      'Paper 1: Data Representation',
      'Paper 1: Transmitting Data',
      'Paper 1: The Internet',
      'Paper 1: Computer Architecture',
      'Paper 1: Data Storage',
      'Paper 1: Security',
      'Paper 1: Input and Output Devices',
      'Paper 1: Automated Systems',
      'Paper 1: Systems and Software',
      'Paper 2: Algorithms 1-4',
      'Paper 2: Databases',
      'Paper 2: Boolean Logic',
    ]),
    units('Business', [
      'Business objectives and organisations',
      'Location and business success',
      'Communication, recruitment, training and motivation',
      'Organisation structure and employees',
      'Business finance and cash flow',
      'Costs, break-even and financial documents',
      'Accounts analysis',
      'Market research, market and marketing mix',
    ]),
    units('English Language', [
      'Paper 2: Reading comprehension',
      'Analysis and comparison of stimulus texts',
      'Writing for audience and purpose',
      'Views, opinions and extended writing',
    ]),
    units('English Literature', [
      'Modern unseen poetry',
      'Poetry anthology comparison',
      'Of Mice and Men',
      'An Inspector Calls',
      'Macbeth or Romeo and Juliet',
      'Essay planning, quotations, analysis and timed writing',
    ]),
    units('Chinese', [
      'Foreign Language: Units A1-E22',
      'Second Language: Units 1-16',
      'Mother Tongue: reading, narrative and argumentative writing',
      'Higher First Language: reading, directed writing, classical essay and extended writing',
    ]),
    units('French', [
      'Home and Abroad',
      'Education and Employment',
      'Personal Life and Relationships',
      'The World Around Us',
      'Social Activities, Fitness and Health (not Paper 2 writing or Paper 3 conversation)',
    ]),
    units('Spanish', [
      'Home and Abroad',
      'Education and Employment',
      'Personal Life and Relationships',
      'The World Around Us',
      'Social Activities, Fitness and Health',
    ]),
    units('Music', [
      'Basic Theory',
      'AoS 1: Baroque Music',
      'AoS 2: Classical Music',
      'AoS 4: Music and Words',
      'AoS 5: Music for Dance',
      'AoS 6: Music for Small Ensemble',
      'AoS 7: Music for Stage and Screen',
    ]),
    units('Geography', [
      'Paper 1: Changing river environments',
      'Paper 1: Changing coastal environments',
      'Paper 1: Tectonic hazards',
      'Paper 2: Changing populations',
      'Paper 2: Changing towns and cities',
      'Paper 2: Development',
      'Paper 2: Changing economies',
    ]),
    units('History', [
      'Germany: rise of Hitler and Nazis to January 1933',
      'Germany: occupied territories and the Second World War',
      'Cold War: reasons for the Cold War',
      'Cold War: the 1950s',
      'Cold War: the thaw and moves towards detente, 1963-72',
      'Russia: Provisional Government and Bolshevik Revolution',
      'Russia: Bolshevik consolidation and Civil War',
      'Russia: War Communism and the New Economic Policy',
    ]),
    units('Design and Technology', [
      'Section A: Core Technical Principles (20%)',
      'Section B: Specialist Technical Principles - Timbers (30%)',
      'Section C: Designing and Making Principles (50%)',
    ]),
    units('Religious Studies', [
      'Christianity: Beliefs and Teachings',
      'Christianity: Practices',
      'Islam: Beliefs and Teachings',
      'Islam: Practices',
      'Religion and Life',
      'Religion, Peace and Conflict',
    ]),
    units('Psychology', [
      'Memory and forgetting',
      'Sleep and dreams',
      'Prosocial behaviour',
      'Visual perception',
      'Experimental research methods',
      'Motivation and needs',
      'Language development',
      'Non-experimental research methods excluding observation',
    ]),
    units('Latin', [
      'Examination-board vocabulary',
      'Grammar',
      'Cupid and Psyche',
      'Aeneid II, Sections 1-4',
    ]),
    units('Drama', [
      'The Hypochondriac short questions',
      'Devised performance questions',
    ]),
    units('Film Studies', [
      'Film language, genre and representation',
      'Comparative analysis',
      'Creative production, management and industry contexts',
    ]),
    units('GCSE Physical Education', ['Component 1', 'Component 2']),
  ],
});

export const DEFAULT_STUDY_PLANS = Object.freeze({
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    interval: 'month',
    description: 'Personal planning and protected commitments.',
    enabled: true,
    features: {
      planner: true,
      commitments: true,
      resources: true,
      focus: true,
      science: false,
      economics: false,
      smartRevision: false,
      mocks: false,
      analytics: false,
    },
  },
  pro_monthly: {
    id: 'pro_monthly',
    name: 'Pro Monthly',
    price: 4.99,
    currency: 'SGD',
    interval: 'month',
    description: 'Practice, recommendations, mocks and advanced progress.',
    enabled: true,
    features: {
      planner: true,
      commitments: true,
      resources: true,
      focus: true,
      science: true,
      economics: true,
      smartRevision: true,
      mocks: true,
      analytics: true,
    },
  },
  pro_annual: {
    id: 'pro_annual',
    name: 'Pro Annual',
    price: 39.99,
    currency: 'SGD',
    interval: 'year',
    description: 'All Pro features, billed annually.',
    enabled: true,
    features: {
      planner: true,
      commitments: true,
      resources: true,
      focus: true,
      science: true,
      economics: true,
      smartRevision: true,
      mocks: true,
      analytics: true,
    },
  },
  lifetime: {
    id: 'lifetime',
    name: 'Lifetime access',
    price: 0,
    currency: 'SGD',
    interval: 'once',
    description: 'Optional owner-managed access.',
    enabled: false,
    features: {
      planner: true,
      commitments: true,
      resources: true,
      focus: true,
      science: true,
      economics: true,
      smartRevision: true,
      mocks: true,
      analytics: true,
    },
  },
});
export const STUDY_ADMIN_ROLES = Object.freeze([
  'owner',
  'administrator',
  'content_manager',
  'support_moderator',
  'student',
]);

const clonePlans = () => structuredClone(DEFAULT_STUDY_PLANS);
const defaultPlatformSettings = () => ({
  maintenanceMode: false,
  paidRegistration: false,
  announcement: '',
  billingMode: 'test_disabled',
  featureFlags: {},
});
export const createStudyPlatform = () => ({
  version: 2,
  registrationOpen: true,
  betaCapacity: 5,
  curriculum: AW4_MOCK_CURRICULUM,
  memberships: [],
  studentStates: {},
  feedback: [],
  audit: [],
  plans: clonePlans(),
  settings: defaultPlatformSettings(),
  transactions: [],
});
export const studyPlatform = (database) => {
  if (!database.studyPlatform || typeof database.studyPlatform !== 'object')
    database.studyPlatform = createStudyPlatform();
  const platform = database.studyPlatform;
  if (!Number.isInteger(platform.betaCapacity)) platform.betaCapacity = 5;
  if (!Array.isArray(platform.feedback)) platform.feedback = [];
  if (!Array.isArray(platform.audit)) platform.audit = [];
  if (!Array.isArray(platform.transactions)) platform.transactions = [];
  platform.settings = {
    ...defaultPlatformSettings(),
    ...(platform.settings || {}),
    featureFlags: { ...(platform.settings?.featureFlags || {}) },
  };
  platform.plans = { ...clonePlans(), ...(platform.plans || {}) };
  for (const [id, fallback] of Object.entries(DEFAULT_STUDY_PLANS))
    platform.plans[id] = {
      ...fallback,
      ...(platform.plans[id] || {}),
      id,
      features: {
        ...fallback.features,
        ...(platform.plans[id]?.features || {}),
      },
    };
  platform.memberships = Array.isArray(platform.memberships)
    ? platform.memberships
    : [];
  platform.memberships.forEach((membership) => {
    membership.planId = Object.hasOwn(platform.plans, membership.planId)
      ? membership.planId
      : 'free';
    membership.role = STUDY_ADMIN_ROLES.includes(membership.role)
      ? membership.role
      : 'student';
    membership.featureOverrides =
      membership.featureOverrides &&
      typeof membership.featureOverrides === 'object'
        ? membership.featureOverrides
        : {};
    membership.subscription = {
      status: 'none',
      source: 'manual',
      ...(membership.subscription || {}),
    };
  });
  return platform;
};

export function defaultStudentState() {
  return {
    version: 2,
    onboardingComplete: false,
    profile: {
      yearGroup: '',
      examinationBoard: '',
      intensity: 'normal',
      examPeriod: '',
      subjects: [],
      scienceAward: 'double',
      mathsWorkloadCap: true,
    },
    commitments: [],
    cancelledOccurrences: [],
    tasks: [],
    exams: [],
    resources: [],
    scienceProgress: defaultScienceProgress(),
    // Economics papers themselves remain in the browser's local storage, while
    // this lightweight evidence record is private to the authenticated student.
    economicsPractice: { attempts: [], sessions: [], dailyChallenges: {} },
    progress: { xp: 0, studyMinutes: 0, achievements: [], attempts: [] },
    settings: {
      maximumDailyMinutes: 120,
      preferredStart: '16:30',
      preferredEnd: '21:30',
      profiles: [],
    },
    updatedAt: new Date().toISOString(),
  };
}

export function membershipFor(platform, userId) {
  return (
    platform.memberships.find((membership) => membership.userId === userId) ||
    null
  );
}

export function membershipIsActive(membership, now = new Date()) {
  if (!membership || membership.status !== 'approved') return false;
  return (
    !membership.expiresAt ||
    Date.parse(`${membership.expiresAt}T23:59:59.999Z`) >= now.getTime()
  );
}

export function entitlementFor(platform, membership, owner = false) {
  if (owner)
    return Object.fromEntries(
      Object.keys(DEFAULT_STUDY_PLANS.pro_monthly.features).map((feature) => [
        feature,
        true,
      ])
    );
  if (!membershipIsActive(membership))
    return { ...(platform.plans?.free || DEFAULT_STUDY_PLANS.free).features };
  const plan =
    platform.plans?.[membership?.planId] ||
    platform.plans?.free ||
    DEFAULT_STUDY_PLANS.free;
  return { ...plan.features, ...(membership?.featureOverrides || {}) };
}

export function publicMembership(membership, platform, owner = false) {
  return membership
    ? {
        status: membershipIsActive(membership)
          ? membership.status
          : membership.status === 'approved'
            ? 'expired'
            : membership.status,
        requestedAt: membership.requestedAt,
        reviewedAt: membership.reviewedAt || null,
        rejectionReason: membership.rejectionReason || '',
        planId: membership.planId || 'free',
        role: owner ? 'owner' : membership.role || 'student',
        expiresAt: membership.expiresAt || null,
        complimentary: Boolean(membership.complimentary),
        subscription: {
          status: membership.subscription?.status || 'none',
          source: membership.subscription?.source || 'manual',
        },
        features: platform
          ? entitlementFor(platform, membership, owner)
          : membership.features || {},
      }
    : null;
}

export function requestStudyMembership(
  platform,
  userId,
  now = new Date().toISOString()
) {
  let membership = membershipFor(platform, userId);
  if (membership) return membership;
  membership = {
    id: randomUUID(),
    userId,
    status: 'pending',
    requestedAt: now,
    reviewedAt: null,
    reviewerId: null,
    planId: 'free',
    role: 'student',
    featureOverrides: {},
    complimentary: false,
    subscription: { status: 'none', source: 'manual' },
    audit: [],
  };
  platform.memberships.push(membership);
  return membership;
}

const recurrenceTypes = new Set([
  'once',
  'daily',
  'weekly',
  'fortnightly',
  'custom',
]);
const activeProfiles = new Set(['normal', 'holiday', 'exam', 'custom']);
export function validateCommitment(input = {}, id = input.id || randomUUID()) {
  const name = String(input.name || '')
    .trim()
    .slice(0, 100);
  const category = COMMITMENT_CATEGORIES.includes(input.category)
    ? input.category
    : 'Other';
  const start = String(input.start || '');
  const end = String(input.end || '');
  const startMinutes = minutes(start);
  const endMinutes = minutes(end);
  if (!name) throw new Error('A commitment name is required.');
  if (
    !Number.isFinite(startMinutes) ||
    !Number.isFinite(endMinutes) ||
    startMinutes >= endMinutes
  )
    throw new Error('Commitment times are invalid.');
  const recurrence = recurrenceTypes.has(input.recurrence)
    ? input.recurrence
    : 'once';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(input.date || '') ? input.date : '';
  if (recurrence === 'once' && !date)
    throw new Error('A one-time commitment needs a date.');
  const weekdays = [
    ...new Set(
      (Array.isArray(input.weekdays) ? input.weekdays : [])
        .map(Number)
        .filter((day) => Number.isInteger(day) && day >= 0 && day <= 6)
    ),
  ];
  if (recurrence !== 'once' && !weekdays.length && recurrence !== 'daily')
    throw new Error('A recurring commitment needs at least one weekday.');
  const startDate = /^\d{4}-\d{2}-\d{2}$/.test(input.startDate || '')
    ? input.startDate
    : date || today();
  const endDate = /^\d{4}-\d{2}-\d{2}$/.test(input.endDate || '')
    ? input.endDate
    : '';
  if (endDate && endDate < startDate)
    throw new Error('The commitment end date precedes its start date.');
  return {
    id,
    name,
    category,
    subject: String(input.subject || '')
      .trim()
      .slice(0, 80),
    start,
    end,
    date,
    recurrence,
    weekdays: recurrence === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : weekdays,
    startDate,
    endDate,
    profile: activeProfiles.has(input.profile) ? input.profile : 'normal',
    location: String(input.location || '')
      .trim()
      .slice(0, 120),
    notes: String(input.notes || '')
      .trim()
      .slice(0, 600),
    color: /^#[0-9a-f]{6}$/i.test(input.color || '') ? input.color : '#7c5cff',
    preparationMinutes: clamp(input.preparationMinutes, 0, 180, 0),
    travelMinutes: clamp(input.travelMinutes, 0, 180, 0),
    fixed: input.fixed !== false,
    createdAt: input.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

const profileForDate = (state, date) => {
  const profile = (state.settings.profiles || []).find(
    (item) => item.startDate <= date && (!item.endDate || item.endDate >= date)
  );
  return profile?.type || 'normal';
};
export function occursOn(commitment, date, state) {
  if (
    commitment.profile !== 'normal' &&
    commitment.profile !== profileForDate(state, date)
  )
    return false;
  if (commitment.date && commitment.date !== date) return false;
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
  if (!commitment.weekdays.includes(weekday(date))) return false;
  if (commitment.recurrence === 'fortnightly')
    return (
      Math.floor(
        (Date.parse(`${date}T00:00:00Z`) -
          Date.parse(`${commitment.startDate}T00:00:00Z`)) /
          86_400_000 /
          7
      ) %
        2 ===
      0
    );
  return true;
}

export function commitmentOccurrences(state, date, includeFlexible = true) {
  return state.commitments
    .filter((commitment) => includeFlexible || commitment.fixed)
    .filter((commitment) => occursOn(commitment, date, state))
    .map((commitment) => ({
      ...commitment,
      date,
      blockedStart: Math.max(
        0,
        minutes(commitment.start) -
          commitment.preparationMinutes -
          commitment.travelMinutes
      ),
      blockedEnd: Math.min(
        1440,
        minutes(commitment.end) + commitment.travelMinutes
      ),
    }));
}

const overlaps = (left, right) =>
  left.start < right.end && left.end > right.start;
export function commitmentConflicts(state, candidate) {
  const dates =
    candidate.recurrence === 'once'
      ? [candidate.date]
      : Array.from({ length: 28 }, (_, index) =>
          addDays(candidate.startDate, index)
        );
  const conflicts = [];
  for (const date of dates)
    if (occursOn({ ...candidate, id: candidate.id || 'draft' }, date, state)) {
      const draft = {
        start: Math.max(
          0,
          minutes(candidate.start) -
            candidate.preparationMinutes -
            candidate.travelMinutes
        ),
        end: Math.min(1440, minutes(candidate.end) + candidate.travelMinutes),
      };
      for (const item of commitmentOccurrences(state, date, true).filter(
        (item) => item.id !== candidate.id
      ))
        if (overlaps(draft, { start: item.blockedStart, end: item.blockedEnd }))
          conflicts.push({ date, with: item.name, commitmentId: item.id });
    }
  return conflicts;
}

function availableSlots(state, date) {
  const start = minutes(state.settings.preferredStart);
  const end = minutes(state.settings.preferredEnd);
  const blocked = commitmentOccurrences(state, date, false)
    .map((item) => ({ start: item.blockedStart, end: item.blockedEnd }))
    .concat(
      state.tasks
        .filter((task) => task.date === date)
        .map((task) => ({ start: minutes(task.start), end: minutes(task.end) }))
    )
    .concat(
      (state.exams || [])
        .filter((exam) => exam.date === date)
        .map((exam) => ({
          start: minutes(exam.time),
          end: minutes(exam.time) + (Number(exam.duration) || 120),
        }))
    )
    .sort((a, b) => a.start - b.start);
  const slots = [];
  let cursor = start;
  for (const item of blocked) {
    if (item.start > cursor && item.start - cursor >= 20)
      slots.push({ start: cursor, end: Math.min(item.start, end) });
    cursor = Math.max(cursor, item.end);
  }
  if (end - cursor >= 20) slots.push({ start: cursor, end });
  return slots.filter((slot) => slot.end > slot.start);
}

export function generateStudentPlan(
  state,
  curriculum,
  from = today(),
  days = 21
) {
  const selected = state.profile.subjects
    .flatMap((subject) =>
      (
        curriculum.subjects.find((entry) => entry.subject === subject)?.units ||
        []
      ).map((unit) => ({ ...unit, subject }))
    )
    .filter((unit) => !state.profile.excludedUnitIds?.includes(unit.id));
  if (!selected.length)
    return {
      tasks: state.tasks || [],
      warning:
        'Choose at least one subject and unit before generating a timetable.',
    };
  // Keep completed, past and still-valid future work. A commitment update only
  // moves affected unfinished work; it never silently deletes the rest.
  const displaced = [];
  const taskList = state.tasks.filter((task) => {
    if (task.completed || task.fixed || task.date < from || !task.generated)
      return true;
    const conflict = commitmentOccurrences(state, task.date, false).some(
      (commitment) =>
        overlaps(
          { start: minutes(task.start), end: minutes(task.end) },
          { start: commitment.blockedStart, end: commitment.blockedEnd }
        )
    );
    if (conflict) displaced.push(task);
    return !conflict;
  });
  const generated = [];
  let cursor = taskList.filter((task) => task.generated).length;
  for (let index = 0; index < days; index += 1) {
    const date = addDays(from, index);
    let dailyMinutes = taskList
      .concat(generated)
      .filter((task) => task.date === date)
      .reduce((sum, task) => sum + task.duration, 0);
    const slots = availableSlots(
      { ...state, tasks: taskList.concat(generated) },
      date
    );
    for (const slot of slots) {
      let slotStart = slot.start;
      while (slot.end - slotStart >= 20) {
        if (dailyMinutes >= state.settings.maximumDailyMinutes) break;
        const pending = displaced[0];
        const duration = Math.min(
          pending ? pending.duration : 45,
          slot.end - slotStart,
          state.settings.maximumDailyMinutes - dailyMinutes
        );
        if (duration < 20) break;
        if (pending && duration < pending.duration) break;
        const upcoming = (state.exams || []).filter(
          (exam) => exam.date >= date && exam.date <= addDays(date, 14)
        );
        const urgent = selected.filter((unit) =>
          upcoming.some((exam) => exam.subject === unit.subject)
        );
        const choices = urgent.length && cursor % 2 === 0 ? urgent : selected;
        const unit = choices[cursor++ % choices.length];
        generated.push({
          ...(pending || {}),
          id: pending?.id || `study-${date}-${slotStart}-${unit.id}`,
          date,
          start: time(slotStart),
          end: time(slotStart + duration),
          duration,
          subject: pending?.subject || unit.subject,
          unitId: pending?.unitId || unit.id,
          unit: pending?.unit || unit.name,
          title: pending?.title || `${unit.subject}: ${unit.name}`,
          objective:
            pending?.objective ||
            `Retrieve and apply key knowledge from ${unit.name}.`,
          activity:
            pending?.activity ||
            (unit.subject === 'Science'
              ? 'Use Science Revision Centre practice.'
              : `Active recall, then timed practice for ${unit.name}.`),
          priority: pending?.priority ?? 3,
          completed: false,
          fixed: false,
          generated: true,
        });
        if (pending) displaced.shift();
        dailyMinutes += duration;
        slotStart += duration;
      }
    }
  }
  if (displaced.length)
    throw new Error(
      'There is not enough available time to reschedule existing sessions. Adjust availability or commitments first.'
    );
  return {
    tasks: taskList.concat(generated),
    warning:
      generated.length ||
      taskList.some(
        (task) => task.generated && !task.completed && task.date >= from
      )
        ? ''
        : 'There is not enough free time inside the selected availability. Adjust commitments, maximum daily minutes, or availability.',
  };
}

export function sanitiseStudentState(input = {}) {
  const next = defaultStudentState();
  next.onboardingComplete = Boolean(input.onboardingComplete);
  next.profile = { ...next.profile, ...(input.profile || {}) };
  next.settings = { ...next.settings, ...(input.settings || {}) };
  next.settings.maximumDailyMinutes = clamp(
    next.settings.maximumDailyMinutes,
    20,
    600,
    120
  );
  next.settings.preferredStart = Number.isFinite(
    minutes(next.settings.preferredStart)
  )
    ? next.settings.preferredStart
    : '16:30';
  next.settings.preferredEnd = Number.isFinite(
    minutes(next.settings.preferredEnd)
  )
    ? next.settings.preferredEnd
    : '21:30';
  if (
    minutes(next.settings.preferredStart) >= minutes(next.settings.preferredEnd)
  )
    throw new Error('Preferred availability must have an end after its start.');
  next.settings.profiles = (
    Array.isArray(next.settings.profiles) ? next.settings.profiles : []
  )
    .filter(
      (item) =>
        item &&
        activeProfiles.has(item.type) &&
        /^\d{4}-\d{2}-\d{2}$/.test(item.startDate || '') &&
        (!item.endDate || /^\d{4}-\d{2}-\d{2}$/.test(item.endDate))
    )
    .slice(0, 30);
  next.commitments = (Array.isArray(input.commitments) ? input.commitments : [])
    .slice(0, 500)
    .map((item) => validateCommitment(item));
  next.cancelledOccurrences = (
    Array.isArray(input.cancelledOccurrences) ? input.cancelledOccurrences : []
  )
    .filter(
      (item) =>
        item &&
        next.commitments.some(
          (commitment) => commitment.id === item.commitmentId
        ) &&
        /^\d{4}-\d{2}-\d{2}$/.test(item.date || '')
    )
    .slice(-1000);
  next.tasks = (Array.isArray(input.tasks) ? input.tasks : [])
    .filter(
      (task) =>
        task &&
        /^\d{4}-\d{2}-\d{2}$/.test(task.date || '') &&
        Number.isFinite(minutes(task.start)) &&
        Number.isFinite(minutes(task.end)) &&
        minutes(task.start) < minutes(task.end)
    )
    .map((task) => ({
      ...task,
      title: String(task.title || '').slice(0, 160),
      completed: Boolean(task.completed),
      duration: clamp(
        task.duration,
        1,
        360,
        minutes(task.end) - minutes(task.start)
      ),
    }))
    .slice(-3000);
  next.exams = (Array.isArray(input.exams) ? input.exams : [])
    .filter((exam) => exam && /^\d{4}-\d{2}-\d{2}$/.test(exam.date || ''))
    .map((exam) => ({
      id: String(exam.id || randomUUID()),
      subject: String(exam.subject || '').slice(0, 80),
      paper: String(exam.paper || '').slice(0, 80),
      date: exam.date,
      time: Number.isFinite(minutes(exam.time)) ? exam.time : '09:00',
    }))
    .slice(0, 100);
  next.resources = (Array.isArray(input.resources) ? input.resources : [])
    .filter((resource) => resource && typeof resource === 'object')
    .map((resource) => ({
      id: String(resource.id || randomUUID()),
      title: String(resource.title || '')
        .trim()
        .slice(0, 120),
      subject: String(resource.subject || '')
        .trim()
        .slice(0, 80),
      type: ['link', 'note', 'local_pdf'].includes(resource.type)
        ? resource.type
        : 'link',
      url: String(resource.url || '')
        .trim()
        .slice(0, 1000),
      tags: (Array.isArray(resource.tags) ? resource.tags : [])
        .map((tag) => String(tag).trim().slice(0, 30))
        .filter(Boolean)
        .slice(0, 12),
      createdAt: resource.createdAt || new Date().toISOString(),
    }))
    .filter((resource) => resource.title)
    .slice(-500);
  next.scienceProgress = mergeScienceProgress(
    defaultScienceProgress(),
    input.scienceProgress || {}
  );
  const economics =
    input.economicsPractice && typeof input.economicsPractice === 'object'
      ? input.economicsPractice
      : {};
  next.economicsPractice = {
    attempts: (Array.isArray(economics.attempts) ? economics.attempts : [])
      .filter((attempt) => attempt && typeof attempt === 'object')
      .slice(-1500),
    sessions: (Array.isArray(economics.sessions) ? economics.sessions : [])
      .filter((session) => session && typeof session === 'object')
      .slice(-100),
    dailyChallenges:
      economics.dailyChallenges && typeof economics.dailyChallenges === 'object'
        ? { ...economics.dailyChallenges }
        : {},
  };
  next.progress = { ...next.progress, ...(input.progress || {}) };
  next.updatedAt = new Date().toISOString();
  for (const task of next.tasks.filter((task) => !task.completed))
    for (const commitment of commitmentOccurrences(next, task.date, false))
      if (
        overlaps(
          { start: minutes(task.start), end: minutes(task.end) },
          { start: commitment.blockedStart, end: commitment.blockedEnd }
        )
      )
        throw new Error(
          `Study session ${task.title} overlaps protected ${commitment.name}.`
        );
  return next;
}
