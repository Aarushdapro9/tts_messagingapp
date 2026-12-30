import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import HistoryWorkshop from './HistoryWorkshop';
import { historyExamPractice } from './historyExamPractice.mjs';

test('provides original 6, 8 and 16 mark questions for each topic', () => {
  for (const topic of ['Germany','Cold War','Russia']) {
    expect(historyExamPractice.filter(item => item.topic === topic).map(item => item.marks)).toEqual([6,8,16]);
  }
  expect(new Set(historyExamPractice.map(item => item.id)).size).toBe(9);
  expect(historyExamPractice.filter(item => item.source).every(item => /simulated/i.test(item.source))).toBe(true);
});

test('shows topic questions and reveals indicative guidance', () => {
  render(<HistoryWorkshop />);
  fireEvent.change(screen.getByLabelText('Workshop topic'),{target:{value:'Russia'}});
  expect(screen.getByText(/Describe two key features of the 1905 Revolution/)).toBeInTheDocument();
  const guidance=screen.getAllByText('Show indicative guidance')[0];
  fireEvent.click(guidance);
  expect(screen.getByText(/Identify and develop two distinct features/)).toBeVisible();
});
