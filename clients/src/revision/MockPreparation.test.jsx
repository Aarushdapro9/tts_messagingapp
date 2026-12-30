import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import MockPreparation from './MockPreparation';

test('shows personal papers and opens the chosen subject or planner', () => {
  const openSubject = jest.fn(), openPlanner = jest.fn();
  render(<MockPreparation subjects={['History']} currentDate="2027-01-20"
    exams={[{ id:'h', subject:'History', paper:'Paper 1', date:'2027-01-25', time:'13:30', duration:90 },
      { id:'p', subject:'Physics', paper:'Paper 1', date:'2027-01-22', time:'08:30', duration:90 }]}
    tasks={[{ title:'Revise causes', subject:'History', date:'2027-01-21', completed:false }]}
    onOpenSubject={openSubject} onOpenPlanner={openPlanner} />);
  expect(screen.getByText('Revise causes')).toBeInTheDocument();
  expect(screen.getByText('History · Paper 1')).toBeInTheDocument();
  expect(screen.queryByText('Physics · Paper 1')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', {name:/History/}));
  expect(openSubject).toHaveBeenCalledWith('History');
  fireEvent.click(screen.getByRole('button', {name:'Open planner'}));
  expect(openPlanner).toHaveBeenCalled();
});
