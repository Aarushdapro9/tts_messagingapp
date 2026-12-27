import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import HistoryPractice from './HistoryPractice';

test('flushes a changed answer when navigating away before the debounce', () => {
  const onSave = jest.fn().mockResolvedValue(undefined);
  const onDraftChange = jest.fn();
  const { unmount } = render(<HistoryPractice onSave={onSave} onDraftChange={onDraftChange} />);
  fireEvent.click(screen.getByRole('button', { name: /Start 25-minute practice/i }));
  fireEvent.click(screen.getByRole('radio', { name: /Hindenburg/i }));
  unmount();
  expect(onDraftChange).toHaveBeenCalled();
  expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ answers: { 'hist-mcq-g-01': 0 } }));
});

test('opening an unchanged saved session does not overwrite it', () => {
  const onSave = jest.fn().mockResolvedValue(undefined);
  const session = { startedAt: Date.now(), updatedAt: Date.now(), index: 0, answers: {}, flags: {}, selfMarks: {}, submitted: false, revision: 2 };
  const { unmount } = render(<HistoryPractice initialSession={session} onSave={onSave} />);
  unmount();
  expect(onSave).not.toHaveBeenCalled();
});

test('a reopened dirty session is retried on leaving', () => {
  const onSave = jest.fn().mockResolvedValue(undefined);
  const session = { startedAt: Date.now() - 100, updatedAt: Date.now(), index: 0, answers: { 'hist-mcq-g-01': 1 }, flags: {}, selfMarks: {}, submitted: false };
  const { unmount } = render(<HistoryPractice initialSession={session} savedAt={session.startedAt} onSave={onSave} externalSaveError="Save failed" />);
  expect(screen.getByRole('alert')).toHaveTextContent('Save failed');
  unmount();
  expect(onSave).toHaveBeenCalledWith(session);
});
