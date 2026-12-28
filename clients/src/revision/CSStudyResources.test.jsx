import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import CSStudyResources, { CS_FLASHCARDS } from './CSStudyResources';
import { getCsPresentations, getCsRecall, saveCsRecall } from '../apis/study';

jest.mock('../apis/study', () => ({ getCsPresentations: jest.fn(), getCsPresentation: jest.fn(), getCsRecall: jest.fn(), saveCsRecall: jest.fn() }));
beforeEach(() => { getCsRecall.mockResolvedValue({ cards: {} }); saveCsRecall.mockImplementation(async (_id, remembered) => ({ card: { needsReview: !remembered, dueAt: new Date().toISOString() } })); });

test('offers presentations and shows original flashcard answers on request', async () => {
  getCsPresentations.mockResolvedValue({ presentations: [{ id: '01', title: 'Languages and translators' }] });
  render(<CSStudyResources />);
  expect(await screen.findByRole('option', { name: 'Languages and translators' })).toBeInTheDocument();
  expect(CS_FLASHCARDS.length).toBe(104);
  expect(screen.queryByText(CS_FLASHCARDS[0][2])).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Show answer' }));
  expect(screen.getByText(CS_FLASHCARDS[0][2])).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getByText(CS_FLASHCARDS[1][1])).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Flashcard topic'), { target: { value: 'Architecture' } });
  expect(screen.getByText('What does the program counter store?')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Show answer' }));
  await screen.findByRole('button', { name: 'I remembered this' });
  fireEvent.click(screen.getByRole('button', { name: 'I remembered this' }));
  expect(await screen.findByText(/1 remembered · 0 to revisit/)).toBeInTheDocument();
});

test('missed cards can be reviewed and cleared after recall', async () => {
  getCsPresentations.mockResolvedValue({ presentations: [] });
  render(<CSStudyResources />);
  await screen.findByText('Computer Science presentations');
  fireEvent.click(screen.getByRole('button', { name: 'Show answer' }));
  await screen.findByRole('button', { name: 'Review again later' });
  fireEvent.click(screen.getByRole('button', { name: 'Review again later' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Review missed cards (1)' }));
  expect(screen.getByText(CS_FLASHCARDS[0][1])).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Show answer' }));
  fireEvent.click(screen.getByRole('button', { name: 'I remembered this' }));
  expect(await screen.findByRole('button', { name: 'Review missed cards (0)' })).toBeDisabled();
});

test('restores account review state and jumps to a due card', async () => {
  getCsPresentations.mockResolvedValue({ presentations: [] });
  getCsRecall.mockResolvedValue({ cards: { 4: { needsReview: true, dueAt: '2020-01-01T00:00:00.000Z' } } });
  render(<CSStudyResources />);
  fireEvent.click(await screen.findByRole('button', { name: 'Go to next due card (1)' }));
  expect(screen.getByText(CS_FLASHCARDS[4][1])).toBeInTheDocument();
});

test('cued recall is scheduled for review rather than independent mastery', async () => {
  getCsPresentations.mockResolvedValue({ presentations: [] });
  render(<CSStudyResources />);
  await screen.findByText('Computer Science presentations');
  fireEvent.click(screen.getByRole('button', { name: 'Show a cue' }));
  fireEvent.click(screen.getByRole('button', { name: 'Show answer' }));
  const button = await screen.findByRole('button', { name: 'Remembered with a cue' });
  fireEvent.click(button);
  expect(await screen.findByRole('button', { name: 'Review missed cards (1)' })).toBeEnabled();
  expect(saveCsRecall).toHaveBeenCalledWith(0, false);
});
