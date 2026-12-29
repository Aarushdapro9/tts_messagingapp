import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Subjects, ownerRevisionSubjects } from './Quest9';

jest.mock('axios', () => ({ create: jest.fn() }));

test('owner subjects provide revision links without changing grades or topics', () => {
  const onSelect = jest.fn(); const persist = jest.fn();
  const state = { topics: [{ id: '1', subject: 'Mathematics', mastery: 'learning' }], subjects: [{ name: 'Mathematics', currentGrade: '8', targetGrade: '9' }] };
  render(<Subjects subjects={['Mathematics', 'History']} state={state} persist={persist} onSelect={onSelect} />);
  const buttons = screen.getAllByRole('button', { name: 'Open revision' });
  fireEvent.click(buttons[0]); fireEvent.click(buttons[1]);
  expect(onSelect.mock.calls).toEqual([['Mathematics'], ['History']]);
  expect(persist).not.toHaveBeenCalled();
  expect(screen.getByDisplayValue('8')).toBeInTheDocument();
});

test('owner can open all curriculum and available tool subjects without changing their study plan', () => {
  const topics = [{ id: '1', subject: 'Mathematics', mastery: 'learning' }];
  const study = { state: { profile: { subjects: ['Mathematics'] } }, curriculum: { subjects: [{ subject: 'Geography' }, { subject: 'Music' }, { subject: 'Mathematics' }] } };
  const subjects = ownerRevisionSubjects(topics, study);
  expect(subjects).toEqual(expect.arrayContaining(['Mathematics', 'Geography', 'Music', 'History', 'Computer Science', 'Business', 'Further Mathematics']));
  expect(subjects.filter((subject) => subject === 'Mathematics')).toHaveLength(1);
  expect(topics).toEqual([{ id: '1', subject: 'Mathematics', mastery: 'learning' }]);
  expect(study.state.profile.subjects).toEqual(['Mathematics']);
  expect(ownerRevisionSubjects([], null)).toEqual(expect.arrayContaining(['History', 'Geography', 'Computer Science']));
});

test('owner can find and open an additional subject by name', () => {
  const onSelect = jest.fn();
  render(<Subjects subjects={['Mathematics', 'History', 'Geography']} state={{ topics: [], subjects: [] }} persist={jest.fn()} onSelect={onSelect} />);
  fireEvent.change(screen.getByRole('searchbox', { name: 'Find a subject' }), { target: { value: 'geo' } });
  expect(screen.getByText('Geography')).toBeInTheDocument();
  expect(screen.queryByText('History')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Open revision' }));
  expect(onSelect).toHaveBeenCalledWith('Geography');
});
