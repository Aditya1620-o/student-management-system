import React from 'react';
import { Link } from 'react-router-dom';

// One input with its label above it.
const Field = ({ label, name, ...inputProps }) => (
  <div className="field">
    <label htmlFor={name}>{label}</label>
    <input id={name} name={name} className="input" {...inputProps} />
  </div>
);

// Shared form used by AddStudent and UpdateStudent.
const StudentForm = ({ form, onChange, onSubmit, submitLabel, error }) => (
  <form className="student-form card" onSubmit={onSubmit}>
    {error && <p className="error-message" role="alert">{error}</p>}

    {/* Two columns on desktop, one on mobile (see addUpdateStudent.css) */}
    <div className="form-grid">
      <Field label="Full name" name="name" placeholder="e.g. Priya Verma" value={form.name} onChange={onChange} required />
      <Field label="Roll number" name="roll" type="number" min="1" placeholder="e.g. 101" value={form.roll} onChange={onChange} required />
      <Field label="Email" name="email" type="email" placeholder="name@example.com" value={form.email} onChange={onChange} required />
      <Field label="Phone" name="phone" type="tel" pattern="\+?[0-9]{7,15}" title="7-15 digits, optionally starting with +"
        placeholder="e.g. 9876543210" value={form.phone} onChange={onChange} required />
      <Field label="Age" name="age" type="number" min="1" max="120" placeholder="e.g. 20" value={form.age} onChange={onChange} required />
      <Field label="Course" name="course" placeholder="e.g. CSE" value={form.course} onChange={onChange} required />
    </div>

    <div className="form-actions">
      <Link to="/students" className="btn btn-outline">Cancel</Link>
      <button type="submit" className="btn btn-primary">{submitLabel}</button>
    </div>
  </form>
);

export const emptyStudent = { name: '', roll: '', email: '', phone: '', age: '', course: '' };

export default StudentForm;
