const DAY = 86_400_000;
const dateAt = (date, time) => new Date(`${date}T${time}:00+08:00`).toISOString();
const isoDate = (date) => {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date);
  const part = (type) => parts.find((item) => item.type === type)?.value;
  return `${part('year')}-${part('month')}-${part('day')}`;
};
// Keep planning dates as calendar dates.  Noon UTC avoids an ISO date shifting
// backwards when this process runs in a timezone west of Singapore.
const parseDate = (value) => new Date(`${value}T12:00:00Z`);
const addDays = (date, count) => isoDate(new Date(parseDate(date).getTime() + count * DAY));
const dayOfWeek = (date) => parseDate(date).getDay();

export const QUEST_SUBJECTS = [
  ['Economics', ['The basic economic problem', 'The allocation of resources', 'Microeconomic decision makers', 'Government and the macroeconomy', 'Economic development']],
  ['Biology', ['Year 10 content', 'Year 11 content', '11.2 CH']],
  ['Chemistry', ['IC: Introductory Chemistry', 'SB: Structure and Bonding', 'OC: Organic Chemistry', 'QA: Quantitative and Analytical', 'RR: Rates of Reaction', 'AA: Acids and Alkalis', 'FAQ: Further Analytical and Quantitative', 'TE: Thermochemistry']],
  ['Physics', ['Heat transfers', 'Waves', 'Forces and motion', 'Circuit electricity', 'Work, energy and power', 'Forces and shape', 'Radioactivity', 'Solids, liquids and gases', 'Electromagnetism']],
  ['Computer Science', ['Number Systems', 'Data Representation', 'Transmitting Data', 'The Internet', 'Computer Architecture', 'Data Storage', 'Security', 'Input and Output Devices', 'Automated Systems', 'Systems and Software', 'Algorithms 1', 'Algorithms 2', 'Algorithms 3', 'Algorithms 4', 'Databases', 'Boolean Logic']],
  ['Chinese', ['Units A1–E22', 'Vocabulary', 'Grammar', 'Reading', 'Writing', 'Listening', 'Speaking']],
  ['Music', ['Basic Theory', 'AoS 1: Baroque Music', 'AoS 2: Classical Music', 'AoS 4: Music and Words', 'AoS 5: Music for Dance', 'AoS 6: Music for Small Ensemble', 'AoS 7: Music for Stage and Screen']],
  ['English Language', ['Reading', 'Analysis of individual texts', 'Comparison across texts', 'Writing for audience and purpose', 'Directed and persuasive writing', 'Timed examination technique']],
  ['English Literature', ['Modern unseen poetry', 'Edexcel anthology poetry comparison', 'Of Mice and Men', 'An Inspector Calls', 'Macbeth', 'Quotations', 'Characters', 'Themes', 'Context', 'Language analysis', 'Essay plans', 'Timed essays']],
  ['Mathematics', Array.from({ length: 13 }, (_, index) => `Unit ${index + 1}`)],
  ['Further Mathematics', Array.from({ length: 14 }, (_, index) => `Unit ${index + 1}`)],
];

export const QUEST_EXAMS = [
  ['2027-01-19', 'English Language', 'English Language', '08:30'], ['2027-01-19', 'Economics Paper 2', 'Economics', '13:30'], ['2027-01-20', 'Chinese Writing', 'Chinese', '08:30'], ['2027-01-20', 'Mathematics Paper 1', 'Mathematics', '13:30'], ['2027-01-21', 'English Literature Paper 1', 'English Literature', '08:30'], ['2027-01-22', 'Chemistry + Triple Extension', 'Chemistry', 'Morning'], ['2027-01-25', 'Physics + Triple Extension', 'Physics', 'Morning'], ['2027-01-26', 'Mathematics Paper 2', 'Mathematics', '08:30'], ['2027-01-27', 'Computer Science Paper 1', 'Computer Science', '14:00'], ['2027-01-29', 'Computer Science Paper 2', 'Computer Science', '08:30'], ['2027-01-29', 'Chinese Reading', 'Chinese', '14:00'], ['2027-02-01', 'Music', 'Music', '11:30'], ['2027-02-01', 'Further Mathematics Paper 1', 'Further Mathematics', '14:00'], ['2027-02-02', 'Biology + Triple Extension', 'Biology', 'Morning'], ['2027-02-02', 'English Literature Paper 2', 'English Literature', '13:30'], ['2027-02-03', 'Chinese Listening', 'Chinese', '08:30'], ['2027-02-04', 'Further Mathematics Paper 2', 'Further Mathematics', '08:30'], ['2027-02-04', 'Economics Paper 1', 'Economics', '11:30'],
].map(([date, title, subject, start]) => ({ id: `exam-${date}-${title}`.replace(/[^a-z0-9]+/gi, '-').toLowerCase(), date, title, subject, start, completed: false, extensionStart: start === 'Morning' ? '' : null }));

const campaignFor = (date) => {
  const ranges = [['2026-11-30', '2026-12-06', 'The Awakening'], ['2026-12-07', '2026-12-13', 'Building the Foundation'], ['2026-12-14', '2026-12-20', 'Holiday Training Arc'], ['2026-12-21', '2026-12-27', 'Exam Technique'], ['2026-12-28', '2027-01-03', 'The Challenge'], ['2027-01-04', '2027-01-10', 'Mock Simulation'], ['2027-01-11', '2027-01-17', 'The Final Push'], ['2027-01-18', '2027-01-18', 'Final preparation day']];
  return ranges.find(([from, to]) => date >= from && date <= to)?.[2] || 'Final Boss Campaign';
};
const focusFor = (subject, topic, minutes) => ({
  Mathematics: [`Complete ${Math.max(8, Math.round(minutes / 4))} mixed problems on ${topic}.`, 'Mark every answer and rework every incorrect problem without notes.'],
  'Further Mathematics': [`Complete ${Math.max(6, Math.round(minutes / 6))} multi-step problems on ${topic}.`, 'Write a correction for each error before moving on.'],
  'English Literature': [`Retrieve 8 quotations or details connected to ${topic}.`, 'Write one analytical paragraph using evidence, method and effect.'],
  'English Language': [`Annotate one unfamiliar extract for language and structure.`, 'Complete one timed response and self-check against the success criteria.'],
  Economics: [`Recall 6 key definitions or diagrams for ${topic}.`, 'Answer one structured response with an evaluation paragraph.'],
  'Computer Science': [`Explain ${topic} from memory in concise notes.`, 'Complete 4 retrieval or pseudocode practice questions and correct them.'],
  Chemistry: [`Recall the essential equations, definitions or diagrams for ${topic}.`, 'Complete 5 exam-style questions, mark, then correct mistakes.'],
  Physics: [`Draw and label the core model or equation set for ${topic}.`, 'Complete 5 exam-style questions and log each misconception.'],
  Biology: [`Create a retrieval sheet for ${topic}.`, 'Answer 5 structured questions, mark them, and correct every missed mark.'],
  Chinese: [`Learn and actively recall 12 items for ${topic}.`, 'Complete a short reading, writing or listening activity and record unfamiliar vocabulary.'],
  Music: [`Identify 6 features, terms or examples for ${topic}.`, 'Listen or analyse one extract and write a concise exam-style paragraph.'],
}[subject] || [`Review ${topic} using active recall.`, 'Complete focused exam practice, mark it, and correct mistakes.']);

function timeAfterMinutes(start, duration) {
  const [hours, minutes] = start.split(':').map(Number); const total = hours * 60 + minutes + duration;
  const clamped = Math.min(23 * 60 + 59, Math.max(0, total));
  return `${String(Math.floor(clamped / 60)).padStart(2, '0')}:${String(clamped % 60).padStart(2, '0')}`;
}
const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));
const isTime = (value) => {
  if (!/^\d{2}:\d{2}$/.test(String(value || ''))) return false;
  const [hours, minutes] = value.split(':').map(Number);
  return hours >= 0 && hours < 24 && minutes >= 0 && minutes < 60;
};
const minutesOfDay = (value) => {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
};
const formatMinutes = (value) =>
  `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
const intervalsOverlap = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && aEnd > bStart;
const examBlocksForDate = (exams, date) =>
  (Array.isArray(exams) ? exams : [])
    .filter((exam) => exam && !exam.completed && exam.date === date)
    .map((exam) => {
      if (exam.start === 'Morning') {
        const end = isTime(exam.extensionStart)
          ? Math.max(12 * 60, minutesOfDay(exam.extensionStart) + 60)
          : 12 * 60;
        return { start: '08:30', end: formatMinutes(Math.min(23 * 60 + 59, end)), title: `Exam: ${exam.title || exam.subject}` };
      }
      if (!isTime(exam.start)) return null;
      const duration = Math.max(30, Math.min(300, Number(exam.duration) || 120));
      return { start: exam.start, end: timeAfterMinutes(exam.start, duration), title: `Exam: ${exam.title || exam.subject}` };
    })
    .filter(Boolean);
const subtractBlocked = (slots, blocked) => {
  let result = slots.map(([start, end]) => [minutesOfDay(start), minutesOfDay(end)]);
  for (const item of blocked) {
    const bStart = minutesOfDay(item.start);
    const bEnd = minutesOfDay(item.end);
    const next = [];
    for (const [sStart, sEnd] of result) {
      if (!intervalsOverlap(sStart, sEnd, bStart, bEnd)) {
        next.push([sStart, sEnd]);
      } else {
        if (bStart - sStart >= 15) next.push([sStart, bStart]);
        if (sEnd - bEnd >= 15) next.push([bEnd, sEnd]);
      }
    }
    result = next;
  }
  return result.map(([start, end]) => [formatMinutes(start), formatMinutes(end)]);
};

function blocksFor(date, isHoliday, ankiMinutes, exams = []) {
  const day = dayOfWeek(date); const weekend = day === 0 || day === 6;
  const blocks = [];
  const block = (title, start, end, kind = 'protected') => blocks.push({ id: `${date}-${title}`.replace(/\W+/g, '-').toLowerCase(), title, start, end, kind, locked: true });
  if (weekend && !isHoliday) block('Protected personal time', '00:00', '18:00');
  if (!weekend && !isHoliday) {
    const arrival = ['16:30', '18:00', '18:30', '18:30', '16:30'][day - 1];
    block('School', '07:50', arrival); block('Rest', arrival, day === 1 || day === 5 ? '17:00' : day === 2 ? '18:30' : '19:00');
  }
  if (day === 2) block('Additional class', '16:45', '18:00');
  if (day === 5) block('Additional class', '20:45', '21:45');
  block('Dinner', day === 5 ? '20:00' : '20:30', day === 5 ? '20:30' : '21:00');
  const ankiEnd = timeAfterMinutes('22:00', ankiMinutes);
  block('Daily Anki', '22:00', ankiEnd, 'anki');
  if (ankiEnd < '22:30') block('Wind-down', ankiEnd, '22:30');
  block('Bedtime', '22:30', '23:59');
  if (isHoliday) {
    block('Morning break', '11:00', '11:15'); block('Lunch and personal time', '12:00', '14:00');
    if (day === 2) { block('Personal time before class', '16:00', '16:45'); block('Personal time after class', '18:00', '19:00'); }
    else block('Personal time', '16:00', '19:00');
    if (day !== 5) block('Free time', '20:00', '20:30');
  }
  if (!isHoliday && !weekend) {
    if (day === 1) { block('Homework', '17:00', '17:45'); block('Break', '18:45', '19:00'); block('Free time', '20:00', '20:30'); }
    if (day === 2) { block('Homework', '18:30', '19:00'); block('Break', '20:00', '20:30'); }
    if (day === 3 || day === 4) { block('Homework', '19:00', '19:30'); block('Break', '20:15', '20:30'); }
    if (day === 5) { block('Homework', '17:00', '17:45'); block('Break', '18:45', '19:00'); block('Break', '19:45', '20:00'); }
  }
  if (weekend && !isHoliday) { block('Break', '19:00', '19:10'); block('Break', '20:10', '20:30'); }
  for (const exam of examBlocksForDate(exams, date)) {
    const coveredBySchool = !weekend && !isHoliday && exam.start >= '07:50' && exam.end <= (['16:30', '18:00', '18:30', '18:30', '16:30'][day - 1]);
    if (!coveredBySchool) block(exam.title, exam.start, exam.end, 'exam');
  }
  return blocks;
}

function availableSlots(date, isHoliday, intensity) {
  const day = dayOfWeek(date); const weekend = day === 0 || day === 6;
  if (isHoliday) {
    const slots = [['09:30', '10:30'], ['10:45', '11:00'], ['11:15', '12:00'], ['14:00', '15:00'], ['15:00', '16:00'], ['19:00', '20:00']];
    // Friday already has an evening class. Keep the holiday plan ambitious without
    // scheduling study over it; every other holiday day gets a 45-minute final block.
    const intensiveTopUp = day === 5 ? [['20:30', '20:45'], ['21:45', '22:00']] : [['21:00', '21:45']];
    return intensity === 'recovery' ? slots.slice(0, 3) : intensity === 'intensive' ? [...slots, ...intensiveTopUp] : slots;
  }
  if (weekend) return day === 6 ? [['18:00', '19:00'], ['19:10', '20:10'], ['21:00', '21:45']] : [['18:00', '19:00'], ['19:10', '20:10'], ['21:00', '21:40']];
  return { 1: [['17:45','18:45'], ['19:00','20:00'], ['21:00','21:45']], 2: [['19:00','20:00'], ['21:00','21:45']], 3: [['19:30','20:15'], ['21:00','22:00']], 4: [['19:30','20:15'], ['21:00','22:00']], 5: [['17:45','18:45'], ['19:00','19:45']] }[day] || [];
}

function minutesBetween(start, end) { const [h1, m1] = start.split(':').map(Number); const [h2, m2] = end.split(':').map(Number); return h2 * 60 + m2 - h1 * 60 - m1; }

const mathsFamily = new Set(['Mathematics', 'Further Mathematics']);
const studyGroupFor = (subject) => mathsFamily.has(subject) ? 'Mathematics & Further Mathematics' : subject;

function selectBalancedTopic(topics, evidence, date, plannedMinutes, groupsUsedToday, exams = QUEST_EXAMS) {
  const groups = [...new Set(topics.map((topic) => studyGroupFor(topic.subject)))];
  const lowestPlanned = Math.min(...groups.map((group) => plannedMinutes.get(group) || 0));
  const upcomingExams = (Array.isArray(exams) ? exams : QUEST_EXAMS)
    .filter((exam) => exam && !exam.completed && isDate(exam.date) && exam.date >= date)
    .sort((a, b) => a.date.localeCompare(b.date));
  const topicEvidence = new Map((evidence.topics || []).map((topic) => [topic.id, topic]));
  const mistakes = evidence.mistakes || [];
  return topics.map((topic, index) => {
    const group = studyGroupFor(topic.subject);
    if (groupsUsedToday.has(group)) return { topic, score: -100000 - index };
    const previous = topicEvidence.get(topic.id) || topic;
    const mastery = previous.mastery || 'unexplored';
    const attempts = Array.isArray(previous.practiceScores) ? previous.practiceScores.length : 0;
    const unresolvedMistakes = mistakes.filter((item) => !item.corrected && (item.subject === topic.subject || item.topic === topic.name)).length;
    const reviewed = previous.lastReviewed ? Math.max(0, Math.round((parseDate(date) - parseDate(previous.lastReviewed)) / DAY)) : 60;
    const fairShare = (lowestPlanned - (plannedMinutes.get(group) || 0)) * 0.35;
    const masteryNeed = mastery === 'unexplored' ? 34 : mastery === 'learning' ? 24 : mastery === 'review due' ? 18 : 5;
    const evidenceNeed = attempts === 0 ? 13 : Math.max(0, 8 - attempts);
    const recencyNeed = Math.min(14, reviewed / 3);
    const mistakeNeed = Math.min(24, unresolvedMistakes * 8);
    const subjectExam = upcomingExams.find((exam) => exam.subject === topic.subject || (mathsFamily.has(exam.subject) && mathsFamily.has(topic.subject)));
    const daysUntilExam = subjectExam ? Math.max(0, Math.round((parseDate(subjectExam.date) - parseDate(date)) / DAY)) : null;
    const examNeed = subjectExam && daysUntilExam <= 18 ? (19 - daysUntilExam) * 2 : 0;
    return { topic, score: fairShare + masteryNeed + evidenceNeed + recencyNeed + mistakeNeed + examNeed - index * .001 };
  }).sort((a, b) => b.score - a.score)[0].topic;
}

export function generateQuestState(customSettings = {}, planningEvidence = {}) {
  const settings = { holidayStart: '2026-12-13', holidayEnd: '2027-01-03', intensity: 'intensive', ankiMinutes: 15, weekendStart: '18:00', sound: false, theme: 'dark', priorityWeights: { exam: 5, mastery: 4, recency: 3, mistakes: 3 }, ...customSettings };
  settings.ankiMinutes = Math.max(5, Math.min(30, Number(settings.ankiMinutes) || 15));
  settings.weekendStart = '18:00';
  if (!isDate(settings.holidayStart)) settings.holidayStart = '2026-12-13';
  if (!isDate(settings.holidayEnd)) settings.holidayEnd = '2027-01-03';
  if (settings.holidayEnd < settings.holidayStart) throw new Error('Holiday end date cannot precede holiday start date.');
  const exams = Array.isArray(planningEvidence.exams) ? planningEvidence.exams : QUEST_EXAMS;
  const topics = QUEST_SUBJECTS.flatMap(([subject, items]) => items.map((name, index) => ({ id: `${subject}-${index}`.replace(/[^a-z0-9]+/gi, '-').toLowerCase(), subject, name, mastery: 'unexplored', lastReviewed: null, nextReview: null, practiceScores: [], weaknesses: [] })));
  const quests = []; const schedule = []; const plannedMinutes = new Map(planningEvidence.seedPlannedMinutes instanceof Map ? planningEvidence.seedPlannedMinutes : []);
  for (let date = '2026-11-30'; date <= '2027-02-04'; date = addDays(date, 1)) {
    const holiday = date >= settings.holidayStart && date <= settings.holidayEnd;
    schedule.push(...blocksFor(date, holiday, settings.ankiMinutes, exams));
    const examBlocks = examBlocksForDate(exams, date);
    const rawSlots = availableSlots(date, holiday, settings.intensity);
    const slots = examBlocks.length ? subtractBlocked(rawSlots, examBlocks) : rawSlots;
    const count = date >= '2027-01-19' ? Math.min(2, slots.length) : slots.length;
    const groupsUsedToday = new Set();
    for (let index = 0; index < count; index += 1) {
      const topic = selectBalancedTopic(topics, planningEvidence, date, plannedMinutes, groupsUsedToday, exams); const [start, end] = slots[index]; const duration = minutesBetween(start, end);
      const instructions = focusFor(topic.subject, topic.name, duration);
      const studyGroup = studyGroupFor(topic.subject);
      quests.push({ id: `quest-${date}-${index}`, date, start, end, duration, subject: topic.subject, studyGroup, topicId: topic.id, topic: topic.name, title: `${studyGroup === 'Mathematics & Further Mathematics' ? `${studyGroup}: ` : ''}${topic.name} training`, difficulty: duration >= 60 ? 'Focused' : 'Light', priority: 3, instructions, subtasks: instructions.map((text, subtaskIndex) => ({ id: `quest-${date}-${index}-step-${subtaskIndex}`, text, completed: false })), technique: 'Active recall → exam practice → mark and correct', xp: Math.min(90, duration), resources: [], notes: '', completed: false, skipped: false, fixed: false });
      groupsUsedToday.add(studyGroup); plannedMinutes.set(studyGroup, (plannedMinutes.get(studyGroup) || 0) + duration);
    }
    quests.push({ id: `anki-${date}`, date, start: '22:00', end: timeAfterMinutes('22:00', settings.ankiMinutes), duration: settings.ankiMinutes, subject: 'Daily system', topic: 'Biology, Chemistry, Physics and Economics Anki', title: 'Protected daily Anki', difficulty: 'Daily', priority: 5, instructions: ['Complete due cards in Biology, Chemistry, Physics and Economics.', 'Flag difficult cards for tomorrow’s review.'], subtasks: [{ id: `anki-${date}-1`, text: 'Complete due cards', completed: false }, { id: `anki-${date}-2`, text: 'Flag difficult cards', completed: false }], technique: 'Spaced repetition', xp: 40, resources: [], notes: '', completed: false, skipped: false, fixed: true });
  }
  return { version: 1, planVersion: 6, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), settings: { ...settings, notifications: false, dashboardAccent: 'violet' }, subjects: QUEST_SUBJECTS.map(([name]) => ({ name, currentGrade: '', targetGrade: '9', color: '' })), topics, exams, quests, schedule, sessions: [], xpTransactions: [], achievements: [], mistakes: [], resources: [], pastPapers: [], goals: [], weeklyReviews: [], habits: {}, rewards: [], economicsPractice: { attempts: [], sessions: [], dailyChallenges: {} }, scienceProgress: { version: 3, flashcards: {}, attempts: [], sessions: [], topicEvidence: {}, blurts: [], diagramAttempts: [], calculationAttempts: [], activeMock: null, activeMockUpdatedAt: '', preferences: { award: 'double', extensionOnly: false }, dailyChallenges: {} } };
}

export function calculateQuest9Summary(state, now = new Date()) {
  const completed = state.quests.filter((quest) => quest.completed); const xp = state.xpTransactions.reduce((total, item) => total + item.amount, 0);
  const focusedMinutes = state.sessions.reduce((total, item) => total + (item.duration || 0), 0) + completed.reduce((total, item) => total + item.duration, 0);
  const level = Math.floor(xp / 300) + 1; const day = isoDate(now);
  const nextExam = state.exams.filter((exam) => !exam.completed && exam.date >= day).sort((a, b) => a.date.localeCompare(b.date))[0] || null;
  const today = state.quests.filter((quest) => quest.date === day); const dates = new Set(completed.map((quest) => quest.date)); let streak = 0; let cursor = day;
  while (dates.has(cursor)) { streak += 1; cursor = addDays(cursor, -1); }
  return { xp, level, focusedMinutes, completedCount: completed.length, streak, todayTotal: today.length, todayDone: today.filter((quest) => quest.completed).length, nextExam, mastery: state.topics.reduce((total, topic) => total + ['confident', 'mastered'].includes(topic.mastery), 0), totalTopics: state.topics.length };
}

export function completeQuest(state, questId, completed) {
  const quest = state.quests.find((item) => item.id === questId); if (!quest) throw new Error('Quest not found.');
  if (quest.completed === completed) return state;
  quest.completed = completed; const transactionId = `quest:${questId}`;
  if (completed) state.xpTransactions.push({ id: transactionId, questId, amount: quest.xp, createdAt: new Date().toISOString() });
  else state.xpTransactions = state.xpTransactions.filter((item) => item.id !== transactionId);
  state.updatedAt = new Date().toISOString(); return state;
}

export function validateQuestState(state) {
  if (!state || !Array.isArray(state.quests) || !Array.isArray(state.topics)) throw new Error('Quest data is invalid.');
  if (state.economicsPractice && (!Array.isArray(state.economicsPractice.attempts) || !Array.isArray(state.economicsPractice.sessions))) throw new Error('Economics practice data is invalid.');
  if (state.scienceProgress && (!Array.isArray(state.scienceProgress.attempts) || !Array.isArray(state.scienceProgress.sessions))) throw new Error('Science progress data is invalid.');
  const lockedBlocks = Array.isArray(state.schedule) ? state.schedule : [];
  for (const quest of state.quests) {
    if (!isTime(quest.start) || !isTime(quest.end) || quest.start >= quest.end) throw new Error(`Invalid times for ${quest.title}.`);
    const dayBlocks = lockedBlocks.filter((item) => item.id.startsWith(quest.date) && item.kind !== 'anki');
    const holiday = quest.date >= state.settings?.holidayStart && quest.date <= state.settings?.holidayEnd;
    const hasProtectedWeekendBlock = dayBlocks.length
      ? dayBlocks.some((item) => item.title === 'Protected personal time' && item.start <= '00:00' && item.end >= '18:00')
      : !holiday;
    if (!quest.completed && !quest.fixed && [0, 6].includes(dayOfWeek(quest.date)) && hasProtectedWeekendBlock && quest.start < '18:00')
      throw new Error('Weekend study cannot start before 6:00 PM outside holidays.');
    for (const block of dayBlocks) {
      if (quest.start < block.end && quest.end > block.start) throw new Error(`${quest.title} overlaps protected ${block.title}.`);
    }
  }
  const tasksByDate = new Map();
  for (const quest of state.quests) { const list = tasksByDate.get(quest.date) || []; list.push(quest); tasksByDate.set(quest.date, list); }
  for (const list of tasksByDate.values()) for (let index = 0; index < list.length; index += 1) for (let next = index + 1; next < list.length; next += 1) if (list[index].start < list[next].end && list[index].end > list[next].start) throw new Error('Study sessions cannot overlap.');
  return state;
}

// Rebuilds only unfinished future work. Completed work, user notes, mastery,
// mistakes and all recorded evidence stay exactly as they are.
export function regenerateFutureQuestPlan(state, settingsPatch = {}, today = isoDate(new Date())) {
  const preservedQuests = state.quests.filter((quest) => quest.date < today || quest.completed || quest.custom);
  const seedPlannedMinutes = new Map();
  for (const quest of preservedQuests) {
    if (!quest.fixed && !quest.skipped && quest.subject) {
      const group = studyGroupFor(quest.subject);
      seedPlannedMinutes.set(group, (seedPlannedMinutes.get(group) || 0) + Number(quest.duration || 0));
    }
  }
  const generated = generateQuestState(
    { ...state.settings, ...settingsPatch },
    { ...state, seedPlannedMinutes }
  );
  const preservedIds = new Set(preservedQuests.map((quest) => quest.id));
  const preservedScheduleDates = new Set(
    preservedQuests.filter((quest) => quest.date < today || quest.completed).map((quest) => quest.date)
  );
  const existingScheduleDates = new Set(
    (Array.isArray(state.schedule) ? state.schedule : [])
      .map((block) => String(block.id || '').slice(0, 10))
      .filter(isDate)
  );
  const useExistingSchedule = (date) => preservedScheduleDates.has(date) && existingScheduleDates.has(date);
  const nextSchedule = [
    ...(Array.isArray(state.schedule) ? state.schedule : []).filter((block) => useExistingSchedule(String(block.id || '').slice(0, 10))),
    ...generated.schedule.filter((block) => !useExistingSchedule(String(block.id || '').slice(0, 10))),
  ];
  const occupiedByDate = new Map();
  for (const quest of preservedQuests) {
    if (!quest.skipped) {
      const list = occupiedByDate.get(quest.date) || [];
      list.push(quest);
      occupiedByDate.set(quest.date, list);
    }
  }
  const nextQuests = [...preservedQuests];
  for (const quest of generated.quests) {
    if (quest.date < today || preservedIds.has(quest.id)) continue;
    const occupied = occupiedByDate.get(quest.date) || [];
    if (occupied.some((item) => intervalsOverlap(minutesOfDay(quest.start), minutesOfDay(quest.end), minutesOfDay(item.start), minutesOfDay(item.end)))) {
      continue;
    }
    nextQuests.push(quest);
    occupied.push(quest);
    occupiedByDate.set(quest.date, occupied);
  }
  nextQuests.sort((a, b) => `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`));
  return {
    ...generated,
    planVersion: 6,
    quests: nextQuests,
    schedule: nextSchedule,
    settings: {
      ...state.settings,
      ...settingsPatch,
      holidayStart: generated.settings.holidayStart,
      holidayEnd: generated.settings.holidayEnd,
      ankiMinutes: generated.settings.ankiMinutes,
      weekendStart: '18:00',
    },
    subjects: state.subjects,
    topics: state.topics,
    exams: state.exams,
    sessions: state.sessions,
    xpTransactions: state.xpTransactions,
    achievements: state.achievements,
    mistakes: state.mistakes,
    resources: state.resources,
    pastPapers: state.pastPapers,
    goals: state.goals,
    weeklyReviews: state.weeklyReviews || [],
    habits: state.habits || {},
    rewards: state.rewards || [],
    economicsPractice: state.economicsPractice || { attempts: [], sessions: [], dailyChallenges: {} },
    scienceProgress: state.scienceProgress || { version: 3, flashcards: {}, attempts: [], sessions: [], topicEvidence: {}, blurts: [], diagramAttempts: [], calculationAttempts: [], activeMock: null, activeMockUpdatedAt: '', preferences: { award: 'double', extensionOnly: false }, dailyChallenges: {} },
    createdAt: state.createdAt,
    updatedAt: new Date().toISOString(),
  };
}
