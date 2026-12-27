import React from 'react';
import { render, screen } from '@testing-library/react';
import { Calendar } from './StudyPlatform';

jest.mock('axios', () => ({ create: jest.fn(), get: jest.fn(), post: jest.fn() }));

const base = { settings: { profiles: [] }, commitments: [], cancelledOccurrences: [], tasks: [] };
const show = (state) => render(<Calendar state={state} view="week" anchor="2026-12-27" onAnchor={() => {}} onEdit={() => {}} />);

test('shows all seven days and an explanation for an empty week', () => {
  const { container } = show(base);
  expect(container.querySelectorAll('.study-day')).toHaveLength(7);
  expect(screen.getByText(/Sun/i)).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent(/No revision sessions, commitments or exams/i);
});

test('shows a scheduled exam even when there are no revision sessions', () => {
  show({ ...base, exams: [{ id: 'exam', date: '2026-12-27', time: '09:00', subject: 'History', paper: 'Paper 1', duration: 90 }] });
  expect(screen.getByText(/History · Paper 1/i)).toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

test('shows a Sunday session and respects one-time cancellations', () => {
  show({ ...base, tasks: [{ id: 'sunday', date: '2026-12-27', start: '10:00', end: '10:45', title: 'History revision' }], commitments: [{ id: 'cancelled', name: 'Cancelled class', recurrence: 'once', date: '2026-12-27', startDate: '2026-12-27', profile: 'normal' }], cancelledOccurrences: [{ commitmentId: 'cancelled', date: '2026-12-27' }] });
  expect(screen.getByRole('button', { name: /History revision/i })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /Cancelled class/i })).not.toBeInTheDocument();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});
