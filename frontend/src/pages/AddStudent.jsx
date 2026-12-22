import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorMessage } from '../api';
import StudentForm, { emptyStudent } from './StudentForm';
import "../css/addUpdateStudent.css";

const AddStudent = () => {
  const [form, setForm] = useState(emptyStudent);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/students', form);
      navigate('/students');
    } catch (err) {
      if (err.response?.status !== 401) alert(errorMessage(err, 'Failed to add student'));
    }
  };

  return (
    <div className="container">
      <h1>Add Student</h1>
      <StudentForm form={form} onChange={handleChange} onSubmit={handleSubmit} submitLabel="Add" />
    </div>
  );
};

export default AddStudent;
