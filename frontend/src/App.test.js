import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

afterEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
});

test('shows the login page when not logged in', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: /admin login/i })).toBeInTheDocument();
  expect(screen.getByLabelText('Email')).toBeInTheDocument();
  expect(screen.getByLabelText('Password')).toBeInTheDocument();
  expect(screen.queryByText(/student management system/i)).not.toBeInTheDocument();
});

test('shows the navbar and highlights the current page', () => {
  localStorage.setItem('token', 'test-token');
  window.history.pushState({}, '', '/add-student');
  render(<App />);
  expect(screen.getByText(/student management system/i)).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /add student/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Add Student' })).toHaveClass('active');
  expect(screen.getByRole('link', { name: 'Students' })).not.toHaveClass('active');
});

test('Logout clears the token and returns to the login page', () => {
  localStorage.setItem('token', 'test-token');
  window.history.pushState({}, '', '/add-student');
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
  expect(localStorage.getItem('token')).toBeNull();
  expect(screen.getByRole('heading', { name: /admin login/i })).toBeInTheDocument();
});
