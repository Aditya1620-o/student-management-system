import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api';
import StudentForm, { emptyStudent } from './StudentForm';
import "../css/addUpdateStudent.css";

const UpdateStudent = () => {
  const [form, setForm] = useState(emptyStudent);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/students/${id}`)
      .then((res) => {
        const { name, roll, email, phone, age, course } = res.data;
        setForm({ name, roll, email, phone: String(phone), age, course });
      })
      .catch((err) => {
        if (err.response?.status === 401) return;
        alert(errorMessage(err, 'Failed to fetch student'));
        navigate('/students');
      });
  }, [id, navigate]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/students/${id}`, form);
      navigate('/students');
    } catch (err) {
      if (err.response?.status !== 401) alert(errorMessage(err, 'Failed to update student'));
    }
  };

  return (
    <div className="container">
      <h1>Update Student</h1>
      <StudentForm form={form} onChange={handleChange} onSubmit={handleSubmit} submitLabel="Update" />
    </div>
  );
};

export default UpdateStudent;
