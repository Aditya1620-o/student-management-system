import React from 'react';

// Shared form fields used by AddStudent and UpdateStudent.
const StudentForm = ({ form, onChange, onSubmit, submitLabel }) => (
  <form className="form" onSubmit={onSubmit}>
    <input name="name" placeholder="Name" value={form.name} onChange={onChange} required />
    <input name="roll" type="number" min="1" placeholder="Roll" value={form.roll} onChange={onChange} required />
    <input name="email" type="email" placeholder="Email" value={form.email} onChange={onChange} required />
    <input name="phone" type="tel" pattern="\+?[0-9]{7,15}" title="7-15 digits, optionally starting with +" placeholder="Phone" value={form.phone} onChange={onChange} required />
    <input name="age" type="number" min="1" max="120" placeholder="Age" value={form.age} onChange={onChange} required />
    <input name="course" placeholder="Course" value={form.course} onChange={onChange} required />
    <button type="submit" className="btn-primary">{submitLabel}</button>
  </form>
);

export const emptyStudent = { name: '', roll: '', email: '', phone: '', age: '', course: '' };

export default StudentForm;
