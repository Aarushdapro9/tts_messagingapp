import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import FadingCue, { GuidedRecall } from './FadingCue';

test('cues are optional and reveal less for stronger recall', () => {
  const onUse = jest.fn();
  const { rerender } = render(<FadingCue topic="Storage" answer="Processor registers store data" level={0} onUse={onUse} />);
  expect(screen.queryByText(/A key word begins/)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Show a cue' }));
  fireEvent.click(screen.getByRole('button', { name: 'Show a little more' }));
  expect(screen.getByText('Pro…')).toBeInTheDocument();
  expect(onUse).toHaveBeenCalledTimes(2);
  rerender(<FadingCue key="next" topic="Storage" answer="Processor registers store data" level={2} onUse={onUse} />);
  fireEvent.click(screen.getByRole('button', { name: 'Show a cue' }));
  fireEvent.click(screen.getByRole('button', { name: 'Show a little more' }));
  expect(screen.getByText('P…')).toBeInTheDocument();
});

test('written practice fades cues after unaided recall and resets after help', () => {
  render(<GuidedRecall topic="Storage" points={['Processor registers store data']} />);
  fireEvent.click(screen.getByText('Suggested points for self-review'));
  fireEvent.click(screen.getByRole('button', { name: 'I recalled this independently' }));
  fireEvent.click(screen.getByRole('button', { name: 'Show a cue' }));
  fireEvent.click(screen.getByRole('button', { name: 'Show a little more' }));
  expect(screen.getByText('Pr…')).toBeInTheDocument();
  fireEvent.click(screen.getByText('Suggested points for self-review'));
  fireEvent.click(screen.getByRole('button', { name: 'Practise again without a cue' }));
  fireEvent.click(screen.getByRole('button', { name: 'Show a cue' }));
  fireEvent.click(screen.getByRole('button', { name: 'Show a little more' }));
  expect(screen.getByText('Pro…')).toBeInTheDocument();
});
