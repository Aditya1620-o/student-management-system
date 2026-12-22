import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api';
import ConfirmDialog from '../components/ConfirmDialog';
import "../css/studentList.css";

const PAGE_SIZE = 10; // students per page

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [studentToDelete, setStudentToDelete] = useState(null); // opens the confirm popup

  // Ask the backend for one page of students matching the search text.
  const fetchStudents = useCallback(async () => {
    try {
      const res = await api.get('/students', { params: { search, page, limit: PAGE_SIZE } });
      setStudents(res.data.students);
      setTotalPages(res.data.totalPages);
      setTotal(res.data.total);
      setError('');
    } catch (err) {
      if (err.response?.status !== 401) setError(errorMessage(err, 'Failed to fetch students'));
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  // Wait 300ms after the user stops typing, then search (avoids a request per key press).
  useEffect(() => {
    const timer = setTimeout(fetchStudents, 300);
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  // Runs when the user clicks "Delete" in the popup.
  const confirmDelete = async () => {
    const id = studentToDelete._id;
    setStudentToDelete(null);
    try {
      await api.delete(`/students/${id}`);
      // If we deleted the last student on this page, go back one page.
      if (students.length === 1 && page > 1) setPage(page - 1);
      else fetchStudents();
    } catch (err) {
      if (err.response?.status !== 401) setError(errorMessage(err, 'Failed to delete student'));
    }
  };

  const closeDialog = useCallback(() => setStudentToDelete(null), []);

  // "Showing 11-12 of 12"
  const firstShown = (page - 1) * PAGE_SIZE + 1;
  const lastShown = firstShown + students.length - 1;

  return (
    <main className="page">
      {/* Title with count on the left, search and Add button on the right */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">{total} {total === 1 ? 'student' : 'students'}</p>
        </div>
        <div className="list-actions">
          <input
            type="search"
            className="input search-input"
            aria-label="Search students"
            placeholder="Search by name, roll or course"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1); // a new search starts from the first page
            }}
          />
          <Link to="/add-student" className="btn btn-primary">+ Add Student</Link>
        </div>
      </div>

      {error && <p className="error-message list-error" role="alert">{error}</p>}

      <div className="card">
        {/* Wrapper lets the table scroll sideways on small screens */}
        <div className="table-wrapper">
          <table className="student-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Age</th>
                <th>Course</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 && (
                <tr>
                  <td colSpan="7" className="empty-row">
                    {loading ? 'Loading students…' : search ? 'No students match your search.' : 'No students yet.'}
                  </td>
                </tr>
              )}
              {students.map((student) => (
                <tr key={student._id}>
                  <td className="col-name">{student.name}</td>
                  <td>{student.roll}</td>
                  <td>{student.email}</td>
                  <td>{student.phone}</td>
                  <td>{student.age}</td>
                  <td>{student.course}</td>
                  <td className="col-actions">
                    <div className="action-buttons">
                      <Link to={`/update-student/${student._id}`} className="btn btn-outline btn-sm">Edit</Link>
                      <button onClick={() => setStudentToDelete(student)} className="btn btn-quiet-danger btn-sm">Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <span className="pagination-info">
            {total > 0 && `Showing ${firstShown}–${lastShown} of ${total}`}
          </span>
          <div className="pagination-controls">
            <button className="btn btn-outline btn-sm" onClick={() => setPage(page - 1)} disabled={page <= 1}>Previous</button>
            <span>Page {page} of {totalPages}</span>
            <button className="btn btn-outline btn-sm" onClick={() => setPage(page + 1)} disabled={page >= totalPages}>Next</button>
          </div>
        </div>
      </div>

      {studentToDelete && (
        <ConfirmDialog title="Delete student?" confirmLabel="Delete" onConfirm={confirmDelete} onCancel={closeDialog}>
          Are you sure you want to delete <strong>{studentToDelete.name}</strong>? This cannot be undone.
        </ConfirmDialog>
      )}
    </main>
  );
};

export default StudentList;
