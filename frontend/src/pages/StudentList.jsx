import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api';
import "../css/studentList.css";

const PAGE_SIZE = 10; // students per page

const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  // Ask the backend for one page of students matching the search text.
  const fetchStudents = useCallback(async () => {
    try {
      const res = await api.get('/students', { params: { search, page, limit: PAGE_SIZE } });
      setStudents(res.data.students);
      setTotalPages(res.data.totalPages);
      setTotal(res.data.total);
    } catch (err) {
      if (err.response?.status !== 401) alert(errorMessage(err, 'Failed to fetch students'));
    }
  }, [search, page]);

  // Wait 300ms after the user stops typing, then search (avoids a request per key press).
  useEffect(() => {
    const timer = setTimeout(fetchStudents, 300);
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await api.delete(`/students/${id}`);
        // If we deleted the last student on this page, go back one page.
        if (students.length === 1 && page > 1) setPage(page - 1);
        else fetchStudents();
      } catch (err) {
        if (err.response?.status !== 401) alert(errorMessage(err, 'Failed to delete student'));
      }
    }
  };

  return (
    <div className="container">
      <h1>Student List</h1>
      <div className="list-toolbar">
        <Link to="/add-student" className="btn-primary">Add Student</Link>
        <input
          type="search"
          className="search-input"
          placeholder="Search by name, roll or course"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1); // a new search starts from the first page
          }}
        />
      </div>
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
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 && (
              <tr><td colSpan="7">{search ? 'No students match your search.' : 'No students yet.'}</td></tr>
            )}
            {students.map((student) => (
              <tr key={student._id}>
                <td>{student.name}</td>
                <td>{student.roll}</td>
                <td>{student.email}</td>
                <td>{student.phone}</td>
                <td>{student.age}</td>
                <td>{student.course}</td>
                <td>
                  <div className="action-buttons">
                    <Link to={`/update-student/${student._id}`} className="btn-secondary">Update</Link>
                    <button onClick={() => handleDelete(student._id)} className="btn-danger">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <button onClick={() => setPage(page - 1)} disabled={page <= 1}>Previous</button>
        <span>Page {page} of {totalPages} ({total} {total === 1 ? 'student' : 'students'})</span>
        <button onClick={() => setPage(page + 1)} disabled={page >= totalPages}>Next</button>
      </div>
    </div>
  );
};

export default StudentList;