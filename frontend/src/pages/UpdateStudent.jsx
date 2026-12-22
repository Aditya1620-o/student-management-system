import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api';
import StudentForm, { emptyStudent } from './StudentForm';
import "../css/addUpdateStudent.css";

const UpdateStudent = () => {
  const [form, setForm] = useState(emptyStudent);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const { id } = useParams();
  const navigate = useNavigate();

  // Load the student into the form.
  useEffect(() => {
    api.get(`/students/${id}`)
      .then((res) => {
        const { name, roll, email, phone, age, course } = res.data;
        setForm({ name, roll, email, phone: String(phone), age, course });
        setLoaded(true);
      })
      .catch((err) => {
        if (err.response?.status !== 401) setError(errorMessage(err, 'Failed to fetch student'));
      });
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.put(`/students/${id}`, form);
      navigate('/students');
    } catch (err) {
      if (err.response?.status !== 401) setError(errorMessage(err, 'Failed to update student'));
    }
  };

  return (
    <main className="page form-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Edit Student</h1>
          <p className="page-subtitle">Update the student's details.</p>
        </div>
      </div>

      {loaded ? (
        <StudentForm form={form} onChange={handleChange} onSubmit={handleSubmit} submitLabel="Save Changes" error={error} />
      ) : error ? (
        // Could not load the student: show why, with a way back
        <div className="card load-error">
          <p className="error-message" role="alert">{error}</p>
          <Link to="/students" className="btn btn-outline">Back to students</Link>
        </div>
      ) : (
        <p className="page-subtitle">Loading student…</p>
      )}
    </main>
  );
};

export default UpdateStudent;
