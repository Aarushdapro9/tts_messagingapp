import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import CSExtra from './CSExtra';

test('circuit diagram can be answered and changed', () => {
  render(<CSExtra />);
  expect(screen.getByRole('img', { name: /Input A 1 and B 0/i })).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Final output'), { target: { value: '1' } });
  fireEvent.click(screen.getByRole('button', { name: 'Check output' }));
  expect(screen.getByRole('status')).toHaveTextContent('Correct.');
  fireEvent.change(screen.getByLabelText('Diagram'), { target: { value: '1' } });
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Final output'), { target: { value: '1' } });
  fireEvent.click(screen.getByRole('button', { name: 'Check output' }));
  expect(screen.getByRole('status')).toHaveTextContent('Not quite');
});
