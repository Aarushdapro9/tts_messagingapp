import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import CSRevisionCentre from './CSRevisionCentre';
import { getCsRecall, rateCsPackCard } from '../apis/study';
jest.mock('../apis/study', () => ({ getCsRecall: jest.fn(), rateCsPackCard: jest.fn() }));
beforeEach(() => { getCsRecall.mockResolvedValue({ cards: {} }); rateCsPackCard.mockResolvedValue({ card: { level: 1 } }); });
test('displays the collection and records a review against its stable ID', async () => {
  render(<CSRevisionCentre />);
  expect(await screen.findByText('How is a webpage retrieved using DNS?')).toBeTruthy();
  expect(screen.getByRole('button', { name: /Knowledge 204/i })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Active recall' }));
  fireEvent.click(screen.getByRole('button', { name: 'Reveal answer' }));
  fireEvent.click(screen.getByRole('button', { name: 'Good' }));
  await waitFor(() => expect(rateCsPackCard).toHaveBeenCalledWith('process-how-is-a-webpage-retrieved-using-dns', 'good'));
  expect(await screen.findByText(/1 of 365 cards reviewed/)).toBeTruthy();
});
test('offers calculation and exam practice as self-marked work', async () => {
  render(<CSRevisionCentre />);
  await screen.findByText('How is a webpage retrieved using DNS?');
  fireEvent.click(screen.getByRole('button', { name: /Calculations 55/i }));
  expect(screen.getByRole('button', { name: 'Show worked solution' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: /Exam practice 20/i }));
  expect(screen.getByText(/self-marked practice/)).toBeTruthy();
});
