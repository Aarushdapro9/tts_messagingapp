import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Subjects } from './Quest9';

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
