import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import StudentList from './StudentList';
import api from '../api';

// Replace the real API with a fake one, so no server is needed.
jest.mock('../api', () => ({
  __esModule: true,
  default: { get: jest.fn(), delete: jest.fn() },
  errorMessage: (err, fallback) => err.response?.data?.msg || fallback,
}));

// The fake API returns one student whose name says which page was asked for.
beforeEach(() => {
  api.get.mockImplementation((url, { params }) =>
    Promise.resolve({
      data: {
        students: [{ _id: String(params.page), name: `Student on page ${params.page}`, roll: params.page, email: 'a@example.com', phone: '1234567', age: 20, course: 'Physics' }],
        page: params.page,
        totalPages: 2,
        total: 11,
      },
    })
  );
});

afterEach(() => jest.clearAllMocks());

const renderPage = () => render(<MemoryRouter><StudentList /></MemoryRouter>);

test('loads page 1 with 10 per page and shows the total in the title area', async () => {
  renderPage();
  expect(await screen.findByText('Student on page 1')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Students' })).toBeInTheDocument();
  expect(screen.getByText('11 students')).toBeInTheDocument();
  expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
  expect(api.get).toHaveBeenLastCalledWith('/students', { params: { search: '', page: 1, limit: 10 } });
  expect(screen.getByText('Previous')).toBeDisabled();
});

test('Next and Previous change the page', async () => {
  renderPage();
  await screen.findByText('Student on page 1');

  fireEvent.click(screen.getByText('Next'));
  expect(await screen.findByText('Student on page 2')).toBeInTheDocument();
  expect(screen.getByText('Next')).toBeDisabled();

  fireEvent.click(screen.getByText('Previous'));
  expect(await screen.findByText('Student on page 1')).toBeInTheDocument();
});

test('searching sends the text and goes back to page 1', async () => {
  renderPage();
  await screen.findByText('Student on page 1');
  fireEvent.click(screen.getByText('Next'));
  await screen.findByText('Student on page 2');

  fireEvent.change(screen.getByPlaceholderText('Search by name, roll or course'), { target: { value: 'physics' } });

  await waitFor(() =>
    expect(api.get).toHaveBeenLastCalledWith('/students', { params: { search: 'physics', page: 1, limit: 10 } })
  );
});

test('says "1 student" (not "1 students") when there is one result', async () => {
  api.get.mockResolvedValue({
    data: { students: [{ _id: 'x', name: 'Only One', roll: 1, email: 'o@example.com', phone: '1234567', age: 20, course: 'IT' }], page: 1, totalPages: 1, total: 1 },
  });
  renderPage();
  expect(await screen.findByText('1 student')).toBeInTheDocument();
  expect(screen.getByText('Showing 1–1 of 1')).toBeInTheDocument();
});

test('Delete opens a popup with the student name; Cancel keeps the student', async () => {
  renderPage();
  await screen.findByText('Student on page 1');

  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  const dialog = screen.getByRole('dialog');
  expect(dialog).toHaveTextContent('Are you sure you want to delete Student on page 1?');

  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(api.delete).not.toHaveBeenCalled();
});

test('confirming in the popup deletes the student and reloads the list', async () => {
  api.delete.mockResolvedValue({ data: { msg: 'Student deleted' } });
  renderPage();
  await screen.findByText('Student on page 1');
  const callsBefore = api.get.mock.calls.length;

  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  // The popup's own Delete button is the second one on screen
  fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[1]);

  await waitFor(() => expect(api.delete).toHaveBeenCalledWith('/students/1'));
  await waitFor(() => expect(api.get.mock.calls.length).toBeGreaterThan(callsBefore));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('Escape closes the popup', async () => {
  renderPage();
  await screen.findByText('Student on page 1');
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  fireEvent.keyDown(document, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

test('a loading error is shown in the page, not in an alert', async () => {
  window.alert = jest.fn();
  api.get.mockRejectedValue({ response: { status: 500, data: { msg: 'Server error' } } });
  renderPage();
  expect(await screen.findByRole('alert')).toHaveTextContent('Server error');
  expect(window.alert).not.toHaveBeenCalled();
});
