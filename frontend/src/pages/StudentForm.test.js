import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import AddStudent from './AddStudent';
import UpdateStudent from './UpdateStudent';
import api from '../api';

// Fake API, so no server is needed.
jest.mock('../api', () => ({
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn() },
  errorMessage: (err, fallback) => err.response?.data?.msg || fallback,
}));

afterEach(() => jest.clearAllMocks());

const fillForm = () => {
  fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Priya Verma' } });
  fireEvent.change(screen.getByLabelText('Roll number'), { target: { value: '103' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'priya@example.com' } });
  fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '9876500103' } });
  fireEvent.change(screen.getByLabelText('Age'), { target: { value: '20' } });
  fireEvent.change(screen.getByLabelText('Course'), { target: { value: 'CSE' } });
};

test('Add: every input has a label, plus Save and Cancel buttons', () => {
  render(<MemoryRouter><AddStudent /></MemoryRouter>);
  ['Full name', 'Roll number', 'Email', 'Phone', 'Age', 'Course'].forEach((label) =>
    expect(screen.getByLabelText(label)).toBeInTheDocument()
  );
  expect(screen.getByRole('button', { name: 'Save Student' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Cancel' })).toHaveAttribute('href', '/students');
});

test('Add: sends the form and goes back to the list', async () => {
  api.post.mockResolvedValue({ data: {} });
  render(
    <MemoryRouter initialEntries={['/add-student']}>
      <Routes>
        <Route path="/add-student" element={<AddStudent />} />
        <Route path="/students" element={<p>List page</p>} />
      </Routes>
    </MemoryRouter>
  );
  fillForm();
  fireEvent.click(screen.getByRole('button', { name: 'Save Student' }));

  expect(await screen.findByText('List page')).toBeInTheDocument();
  expect(api.post).toHaveBeenCalledWith('/students', {
    name: 'Priya Verma', roll: '103', email: 'priya@example.com', phone: '9876500103', age: '20', course: 'CSE',
  });
});

test('Add: a server error is shown in red on the page, not in an alert', async () => {
  window.alert = jest.fn();
  api.post.mockRejectedValue({ response: { status: 409, data: { msg: 'A student with this roll already exists' } } });
  render(<MemoryRouter><AddStudent /></MemoryRouter>);
  fillForm();
  fireEvent.click(screen.getByRole('button', { name: 'Save Student' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('A student with this roll already exists');
  expect(window.alert).not.toHaveBeenCalled();
});

test('Edit: loads the student into the form and saves changes', async () => {
  api.get.mockResolvedValue({ data: { _id: 'abc', name: 'Rohan Gupta', roll: 104, email: 'rohan@example.com', phone: '9876500104', age: 21, course: 'ECE' } });
  api.put.mockResolvedValue({ data: {} });
  render(
    <MemoryRouter initialEntries={['/update-student/abc']}>
      <Routes>
        <Route path="/update-student/:id" element={<UpdateStudent />} />
        <Route path="/students" element={<p>List page</p>} />
      </Routes>
    </MemoryRouter>
  );

  expect(await screen.findByDisplayValue('Rohan Gupta')).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Course'), { target: { value: 'IT' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

  expect(await screen.findByText('List page')).toBeInTheDocument();
  expect(api.put).toHaveBeenCalledWith('/students/abc', expect.objectContaining({ course: 'IT', name: 'Rohan Gupta' }));
});

test('Edit: a missing student shows an error and a way back', async () => {
  api.get.mockRejectedValue({ response: { status: 404, data: { msg: 'Student not found' } } });
  render(
    <MemoryRouter initialEntries={['/update-student/missing']}>
      <Routes><Route path="/update-student/:id" element={<UpdateStudent />} /></Routes>
    </MemoryRouter>
  );
  expect(await screen.findByRole('alert')).toHaveTextContent('Student not found');
  expect(screen.getByRole('link', { name: 'Back to students' })).toBeInTheDocument();
});
