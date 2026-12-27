import test from 'node:test';
import assert from 'node:assert/strict';
import { verifiedMockExams } from './mockExams.mjs';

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
