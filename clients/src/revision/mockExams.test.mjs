import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarDaysUntil, prepareMockOverview, verifiedMockExams } from './mockExams.mjs';

test('verified school papers have unique ids and complete exam windows', () => {
  assert.equal(
    new Set(verifiedMockExams.map((paper) => paper.id)).size,
    verifiedMockExams.length
  );
  assert.ok(
    verifiedMockExams.every(
      (paper) =>
        /^2027-0[12]-\d{2}$/.test(paper.date) &&
        /^\d{2}:\d{2}$/.test(paper.time) &&
        paper.duration > 0
    )
  );
  assert.deepEqual(
    verifiedMockExams.find((paper) => paper.id === 'aw4-history-1'),
    {
      id: 'aw4-history-1',
      subject: 'History',
      paper: 'Paper 1',
      date: '2027-01-25',
      time: '13:30',
      duration: 90,
    }
  );
});

test('personal countdowns use calendar dates, selected subjects and unfinished tasks', () => {
  assert.equal(calendarDaysUntil('2027-01-01', '2026-12-31'), 1);
  assert.equal(calendarDaysUntil('2027-02-30', '2027-02-01'), null);
  assert.equal(calendarDaysUntil('2027-01-19', '2027-01-20'), -1);
  const exams = [
    { id: 'b', subject: 'History', date: '2027-01-25', time: '13:30' },
    { id: 'a', subject: 'History', date: '2027-01-25', time: '08:30' },
    { id: 'c', subject: 'Physics', date: '2027-01-22', time: '08:30' },
  ];
  const overview = prepareMockOverview(exams, ['History'], [
    { subject: 'History', completed: false }, { subject: 'History', completed: true },
  ], '2027-01-20');
  assert.deepEqual(overview.map((paper) => paper.id), ['a', 'b']);
  assert.equal(overview[0].days, 5);
  assert.equal(overview[0].pending.length, 1);
});
