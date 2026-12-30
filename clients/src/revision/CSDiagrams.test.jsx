import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import CSDiagrams from './CSDiagrams';
import CSCalculationDrill from './CSCalculationDrill';

test('diagram supports keyboard-friendly selection and feedback', () => {
 render(<CSDiagrams />);
 fireEvent.change(screen.getByLabelText('Choose an answer'), { target: { value: 'DNS resolver' } });
 fireEvent.click(screen.getByRole('button', { name: 'Connect stage 1 to 2' }));
 fireEvent.click(screen.getByRole('button', { name: 'Connect stage 2 to 3' }));
 fireEvent.click(screen.getByRole('button', { name: 'Check diagram' }));
 expect(screen.getByRole('status').textContent).toMatch(/Correct/);
 fireEvent.change(screen.getByLabelText('Diagram'), { target: { value: 'feedback' } });
 expect(screen.queryByRole('status')).toBeNull();
});
test('calculation drill validates answer and shows the correct result', () => {
 render(<CSCalculationDrill />);
 fireEvent.change(screen.getByLabelText('Type'), { target: { value: 'storage' } });
 fireEvent.change(screen.getByLabelText('Answer'), { target: { value: 'wrong units' } });
 fireEvent.click(screen.getByRole('button', { name: 'Check answer' }));
 expect(screen.getByRole('status').textContent).toMatch(/whole number of bytes/);
});
