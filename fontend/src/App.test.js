import { render, screen } from '@testing-library/react';
import App from './App';

afterEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
});

test('shows the login page when not logged in', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /admin login/i })).toBeInTheDocument();
  expect(screen.queryByText(/student management system/i)).not.toBeInTheDocument();
});

test('shows the navbar when a token is saved', () => {
  localStorage.setItem('token', 'test-token');
  window.history.pushState({}, '', '/add-student');
  render(<App />);
  expect(screen.getByText(/student management system/i)).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /add student/i })).toBeInTheDocument();
});
