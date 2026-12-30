// School-provided January 2027 timetable, visually checked against the table.
// Students opt in to individual papers; no exams are added automatically.
export const verifiedMockExams = Object.freeze([
  { id: 'aw4-french-1', subject: 'French', paper: 'Paper 1 (listening)', date: '2027-02-03', time: '11:30', duration: 45 },
  { id: 'aw4-french-2', subject: 'French', paper: 'Paper 2', date: '2027-01-20', time: '08:30', duration: 105 },
  { id: 'aw4-spanish-1', subject: 'Spanish', paper: 'Paper 1 (listening)', date: '2027-02-03', time: '10:00', duration: 45 },
  { id: 'aw4-spanish-2', subject: 'Spanish', paper: 'Paper 2', date: '2027-01-20', time: '08:30', duration: 105 },
  { id: 'aw4-psychology-1', subject: 'Psychology', paper: 'Paper 1', date: '2027-01-22', time: '13:30', duration: 90 },
  { id: 'aw4-psychology-2', subject: 'Psychology', paper: 'Paper 2', date: '2027-01-28', time: '11:30', duration: 80 },
  { id: 'aw4-latin-1', subject: 'Latin', paper: 'Paper 1', date: '2027-01-20', time: '08:30', duration: 90 },
  { id: 'aw4-latin-2', subject: 'Latin', paper: 'Paper 2', date: '2027-01-26', time: '11:30', duration: 60 },
  { id: 'aw4-latin-3', subject: 'Latin', paper: 'Paper 3', date: '2027-01-29', time: '14:00', duration: 60 },
  { id: 'aw4-music', subject: 'Music', paper: 'Music assessment', date: '2027-02-01', time: '11:30', duration: 75 },
  { id: 'aw4-drama', subject: 'Drama', paper: 'Drama assessment', date: '2027-01-27', time: '08:30', duration: 120 },
  { id: 'aw4-design-technology', subject: 'Design and Technology', paper: 'Written assessment', date: '2027-02-01', time: '08:30', duration: 120 },
  {
    id: 'aw4-english-language',
    subject: 'English Language',
    paper: 'Paper 2',
    date: '2027-01-19',
    time: '08:30',
    duration: 120,
  },
  {
    id: 'aw4-economics-2',
    subject: 'Economics',
    paper: 'Paper 2',
    date: '2027-01-19',
    time: '13:30',
    duration: 120,
  },
  {
    id: 'aw4-economics-1',
    subject: 'Economics',
    paper: 'Paper 1',
    date: '2027-02-04',
    time: '11:30',
    duration: 60,
  },
  {
    id: 'aw4-maths-1',
    subject: 'Mathematics',
    paper: 'Paper 1',
    date: '2027-01-20',
    time: '13:30',
    duration: 120,
  },
  {
    id: 'aw4-maths-2',
    subject: 'Mathematics',
    paper: 'Paper 2',
    date: '2027-01-26',
    time: '08:30',
    duration: 120,
  },
  {
    id: 'aw4-further-maths-1',
    subject: 'Further Mathematics',
    paper: 'Paper 1',
    date: '2027-02-01',
    time: '14:00',
    duration: 90,
  },
  {
    id: 'aw4-further-maths-2',
    subject: 'Further Mathematics',
    paper: 'Paper 2',
    date: '2027-02-04',
    time: '08:30',
    duration: 90,
  },
  {
    id: 'aw4-chemistry',
    subject: 'Chemistry',
    paper: 'Written paper',
    date: '2027-01-22',
    time: '08:30',
    duration: 90,
  },
  {
    id: 'aw4-physics',
    subject: 'Physics',
    paper: 'Written paper',
    date: '2027-01-25',
    time: '08:30',
    duration: 90,
  },
  {
    id: 'aw4-biology',
    subject: 'Biology',
    paper: 'Written paper',
    date: '2027-02-02',
    time: '08:30',
    duration: 90,
  },
  {
    id: 'aw4-english-literature-1',
    subject: 'English Literature',
    paper: 'Paper 1',
    date: '2027-01-21',
    time: '08:30',
    duration: 120,
  },
  {
    id: 'aw4-english-literature-2',
    subject: 'English Literature',
    paper: 'Paper 2',
    date: '2027-02-02',
    time: '13:30',
    duration: 105,
  },
  {
    id: 'aw4-geography-1',
    subject: 'Geography',
    paper: 'Paper 1',
    date: '2027-01-21',
    time: '13:30',
    duration: 105,
  },
  {
    id: 'aw4-geography-2',
    subject: 'Geography',
    paper: 'Paper 2',
    date: '2027-01-28',
    time: '08:30',
    duration: 105,
  },
  {
    id: 'aw4-business-1',
    subject: 'Business',
    paper: 'Paper 1',
    date: '2027-01-27',
    time: '11:30',
    duration: 75,
  },
  {
    id: 'aw4-business-2',
    subject: 'Business',
    paper: 'Paper 2',
    date: '2027-01-29',
    time: '11:30',
    duration: 75,
  },
  {
    id: 'aw4-history-1',
    subject: 'History',
    paper: 'Paper 1',
    date: '2027-01-25',
    time: '13:30',
    duration: 90,
  },
  {
    id: 'aw4-history-2',
    subject: 'History',
    paper: 'Paper 2',
    date: '2027-01-28',
    time: '14:00',
    duration: 45,
  },
  {
    id: 'aw4-computer-science-1',
    subject: 'Computer Science',
    paper: 'Paper 1',
    date: '2027-01-27',
    time: '14:00',
    duration: 105,
  },
  {
    id: 'aw4-computer-science-2',
    subject: 'Computer Science',
    paper: 'Paper 2',
    date: '2027-01-29',
    time: '08:30',
    duration: 105,
  },
  {
    id: 'aw4-pe-1',
    subject: 'GCSE Physical Education',
    paper: 'Paper 1',
    date: '2027-01-26',
    time: '14:00',
    duration: 90,
  },
  {
    id: 'aw4-pe-2',
    subject: 'GCSE Physical Education',
    paper: 'Paper 2',
    date: '2027-02-03',
    time: '14:00',
    duration: 75,
  },
]);

// Compare calendar dates rather than local/UTC timestamps so a timezone change
// cannot move a countdown by a day.
export function calendarDaysUntil(date, currentDate) {
  const dayNumber = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
    const [year, month, day] = value.split('-').map(Number);
    const timestamp = Date.UTC(year, month - 1, day);
    const checked = new Date(timestamp);
    if (checked.getUTCFullYear() !== year || checked.getUTCMonth() !== month - 1 || checked.getUTCDate() !== day) return null;
    return timestamp / 86400000;
  };
  const target = dayNumber(date);
  const now = dayNumber(currentDate);
  return target === null || now === null ? null : target - now;
}

export function prepareMockOverview(exams = [], subjects = [], tasks = [], currentDate) {
  const selected = new Set(subjects);
  return exams
    .filter((exam) => selected.has(exam.subject))
    .map((exam) => {
      const days = calendarDaysUntil(exam.date, currentDate);
      const pending = tasks.filter((task) => task.subject === exam.subject && !task.completed);
      return { ...exam, days, pending };
    })
    .filter((exam) => exam.days !== null)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
}
