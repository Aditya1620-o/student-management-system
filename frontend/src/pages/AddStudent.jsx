import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api';
import StudentForm, { emptyStudent } from './StudentForm';
import "../css/addUpdateStudent.css";

const AddStudent = () => {
  const [form, setForm] = useState(emptyStudent);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/students', form);
      navigate('/students');
    } catch (err) {
      // Show the server's message (e.g. "roll already exists") on the page
      if (err.response?.status !== 401) setError(errorMessage(err, 'Failed to add student'));
    }
  };

  return (
    <main className="page form-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Add Student</h1>
          <p className="page-subtitle">Enter the new student's details.</p>
        </div>
      </div>
      <StudentForm form={form} onChange={handleChange} onSubmit={handleSubmit} submitLabel="Save Student" error={error} />
    </main>
  );
};

export default AddStudent;
