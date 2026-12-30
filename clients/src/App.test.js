import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

jest.mock('./pages/Login', () => () => <div>Messaging login</div>);
jest.mock('./pages/Regsiter', () => () => <div>Messaging registration</div>);
jest.mock('./pages/Home', () => () => <div>Messages</div>);
jest.mock('./components/Start', () => () => <div>Start</div>);
jest.mock('./pages/Admin', () => () => <div>Admin</div>);
jest.mock('./pages/PublicGames', () => () => <div>Games</div>);
jest.mock('./pages/Quest9', () => () => <div>Quest 9</div>);
jest.mock('./pages/StudyPlatform', () => () => <div>Study workspace</div>);
jest.mock('./pages/StudyLogin', () => () => <div>Study login</div>);
jest.mock('./pages/StudyRegister', () => () => <div>Study registration</div>);

test.each([
  ['/study/subjects', 'Study workspace'],
  ['/study/login', 'Study login'],
  ['/quest-9', 'Quest 9'],
])('routes %s to %s', (path, label) => {
  window.history.pushState({}, '', path);
  render(<App />);
  expect(screen.getByText(label)).toBeInTheDocument();
});
