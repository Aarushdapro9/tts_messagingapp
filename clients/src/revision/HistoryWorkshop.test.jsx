import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import HistoryWorkshop from './HistoryWorkshop';

test('checks chronology and offers clearly fictional sources for each topic', () => {
  render(<HistoryWorkshop />);
  const event = (name) => screen.getByRole('button', {name});
  fireEvent.click(event('Munich Putsch'));
  fireEvent.click(event('Nazi Party refounded'));
  fireEvent.click(event('Great Depression'));
  fireEvent.click(event('July Reichstag election'));
  expect(screen.getByRole('status')).toHaveTextContent('Correct chronological order.');
  expect(within(screen.getByLabelText('Selected event order')).getAllByRole('listitem')).toHaveLength(4);
  fireEvent.click(screen.getByRole('button', {name:'Reset order'}));
  expect(within(screen.getByLabelText('Selected event order')).queryAllByRole('listitem')).toHaveLength(0);
  fireEvent.change(screen.getByLabelText('Workshop topic'), {target:{value:'Russia'}});
  expect(screen.getByText(/Both sources below are fictional/)).toBeInTheDocument();
  expect(screen.getByText(/fictional factory worker/)).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Your comparison'), {target:{value:'They have different perspectives.'}});
  expect(screen.getByLabelText('Your comparison')).toHaveValue('They have different perspectives.');
  fireEvent.change(screen.getByLabelText('Workshop topic'), {target:{value:'Cold War'}});
  expect(screen.getByLabelText('Your comparison')).toHaveValue('');
  fireEvent.change(screen.getByLabelText('Workshop topic'), {target:{value:'Russia'}});
  expect(screen.getByLabelText('Your comparison')).toHaveValue('They have different perspectives.');
});

test('restores account drafts and autosaves topic-specific edits', async () => {
  jest.useFakeTimers();
  const save = jest.fn().mockResolvedValue(undefined);
  render(<HistoryWorkshop initialDrafts={{Germany:{thesis:'Earlier work'}}} onSave={save} />);
  expect(screen.getByLabelText('Your judgement')).toHaveValue('Earlier work');
  fireEvent.change(screen.getByLabelText('Your judgement'), {target:{value:'Updated argument'}});
  await act(async () => { jest.advanceTimersByTime(1000); });
  expect(save).toHaveBeenCalledWith({Germany:{thesis:'Updated argument'}});
  jest.useRealTimers();
});
