import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Onboarding } from './StudyPlatform';

jest.mock('axios', () => ({ create: jest.fn(), get: jest.fn(), post: jest.fn() }));

test('onboarding carries the saved version forward and lets a student choose a Chinese pathway', async () => {
  const state = { onboardingComplete: false, updatedAt: 'first', profile: { subjects: [], yearGroup: '', examPeriod: '' }, settings: { maximumDailyMinutes: 120, preferredStart: '16:30', preferredEnd: '21:30' } };
  const curriculum = { subjects: [{ subject: 'Chinese', units: [{ id: 'chinese-1', name: 'Foreign language' }, { id: 'chinese-2', name: 'Second language' }] }] };
  const onSave = jest.fn(async (draft) => ({ ...draft, updatedAt: `version-${onSave.mock.calls.length}` }));
  render(<Onboarding state={state} curriculum={curriculum} onSave={onSave} />);
  fireEvent.click(screen.getByRole('button', { name: /save and continue/i }));
  await screen.findByText('Select your subjects');
  fireEvent.click(screen.getByRole('checkbox', { name: /Chinese/i }));
  expect(screen.getByRole('button', { name: /save and continue/i })).toBeDisabled();
  fireEvent.change(screen.getByLabelText('Chinese pathway'), { target: { value: 'chinese-2' } });
  fireEvent.click(screen.getByRole('button', { name: /save and continue/i }));
  await screen.findByText('Daily revision limit');
  fireEvent.click(screen.getByRole('button', { name: /open my workspace/i }));
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(3));
  expect(onSave.mock.calls[1][0].updatedAt).toBe('version-1');
  expect(onSave.mock.calls[2][0].updatedAt).toBe('version-2');
  expect(onSave.mock.calls[2][0].profile.excludedUnitIds).toEqual(['chinese-1']);
  expect(onSave.mock.calls[2][0].onboardingComplete).toBe(true);
});
