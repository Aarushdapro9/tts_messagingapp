import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import JSZip from 'jszip';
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

test('flip card and keyboard navigation keep answers hidden until flipped', async () => {
  getCsPresentations.mockResolvedValue({ presentations: [] });
  render(<CSStudyResources />);
  await screen.findByText('Computer Science presentations');
  fireEvent.keyDown(screen.getByRole('button', { name: 'Show answer' }), { key: 'ArrowRight' });
  expect(screen.getByText(CS_FLASHCARDS[1][1])).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Show answer' }));
  expect(screen.getByText(CS_FLASHCARDS[1][2])).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Hide answer' }));
  expect(screen.queryByText(CS_FLASHCARDS[1][2])).not.toBeInTheDocument();
});

test('opens presentations from the archive and reuses the download', async () => {
  getCsPresentations.mockResolvedValue({ presentations: [{ id: '01', title: 'First' }, { id: '02', title: 'Second' }] });
  const originalFetch = global.fetch;
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  global.fetch = jest.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) });
  URL.createObjectURL = jest.fn().mockReturnValue('blob:test');
  URL.revokeObjectURL = jest.fn();
  const file = jest.fn(() => ({ async: async () => new Uint8Array([37, 80, 68, 70]) }));
  const zip = jest.spyOn(JSZip, 'loadAsync').mockResolvedValue({ file });
  const { unmount } = render(<CSStudyResources />);
  await screen.findByRole('option', { name: 'First' });
  fireEvent.change(screen.getByLabelText('Presentation'), { target: { value: '01' } });
  expect(await screen.findByTitle('Computer Science presentation')).toHaveAttribute('src', 'blob:test');
  fireEvent.change(screen.getByLabelText('Presentation'), { target: { value: '02' } });
  await waitFor(() => expect(file).toHaveBeenCalledWith('02.pdf'));
  expect(global.fetch).toHaveBeenCalledTimes(1);
  unmount(); zip.mockRestore(); global.fetch = originalFetch; URL.createObjectURL = originalCreate; URL.revokeObjectURL = originalRevoke;
});

test('process notes are searchable and process cards save separately from core cards', async () => {
  getCsPresentations.mockResolvedValue({ presentations: [] });
  render(<CSStudyResources />);
  await screen.findByRole('heading', { name: 'Process notes' });
  fireEvent.change(screen.getByLabelText('Search processes'), { target: { value: 'fetch–decode–execute' } });
  expect(screen.getByRole('heading', { name: /fetch–decode–execute/i })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Processes (65)' }));
  expect(screen.getByText('How is a webpage retrieved using DNS?')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Show answer' }));
  const button = await screen.findByRole('button', { name: 'I remembered this' });
  fireEvent.click(button);
  await waitFor(() => expect(saveCsRecall).toHaveBeenCalledWith(104, true));
});
