import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import EnglishLanguageWorkspace from './EnglishLanguageWorkspace';

test('shows original passages and marks a reading answer', () => {
  render(<EnglishLanguageWorkspace />);
  expect(screen.getByText(/A place to stay/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('radio', { name: /sign does not ask visitors to spend money/i }));
  expect(screen.getByRole('status')).toHaveTextContent('Correct.');
  expect(screen.getByText(/not currently saved/i)).toBeInTheDocument();
});
