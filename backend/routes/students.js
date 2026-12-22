const express = require('express');
const mongoose = require('mongoose');
const Student = require('../models/Student');
const auth = require('../middleware/auth');

const router = express.Router();

// Turn Mongoose/Mongo errors into meaningful HTTP responses.
function handleError(err, res) {
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || err.keyPattern || {})[0] || 'field';
    return res.status(409).json({ msg: `A student with this ${field} already exists` });
  }
  if (err instanceof mongoose.Error.ValidationError) {
    const msg = Object.values(err.errors).map(e => e.message).join(', ');
    return res.status(400).json({ msg });
  }
  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ msg: `Invalid ${err.path}` });
  }
  console.error(err);
  return res.status(500).json({ msg: 'Server error' });
}

// Reject malformed ids before they hit the database.
router.param('id', (req, res, next, id) => {
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({ msg: 'Student not found' });
  next();
});

const pickFields = ({ name, roll, email, phone, age, course }) => ({ name, roll, email, phone, age, course });

// Build a MongoDB filter from the search text.
// Matches name or course (partial, case-insensitive) or the exact roll number.
function buildSearchFilter(search) {
  const text = (search || '').trim();
  if (!text) return {}; // no search = all students

  // Escape special characters so the text is treated literally (e.g. "C++").
  const regex = new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const conditions = [{ name: regex }, { course: regex }];
  if (/^\d+$/.test(text)) conditions.push({ roll: Number(text) });
  return { $or: conditions };
}

// GET /api/students?search=abc&page=1&limit=10
router.get('/students', auth, async (req, res) => {
  try {
    const filter = buildSearchFilter(req.query.search);

    // Read page and limit from the URL, with safe defaults (limit capped at 100).
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

    // Get one page of matching students and the total count at the same time.
    const [students, total] = await Promise.all([
      Student.find(filter).sort({ roll: 1 }).skip((page - 1) * limit).limit(limit),
      Student.countDocuments(filter),
    ]);

    res.json({
      students,
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1),
    });
  } catch (err) {
    handleError(err, res);
  }
});

router.get('/students/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ msg: 'Student not found' });
    res.json(student);
  } catch (err) {
    handleError(err, res);
  }
});

router.post('/students', auth, async (req, res) => {
  try {
    const newStudent = await Student.create(pickFields(req.body));
    res.status(201).json(newStudent);
  } catch (err) {
    handleError(err, res);
  }
});

router.put('/students/:id', auth, async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, pickFields(req.body), { new: true, runValidators: true });
    if (!student) return res.status(404).json({ msg: 'Student not found' });
    res.json(student);
  } catch (err) {
    handleError(err, res);
  }
});

router.delete('/students/:id', auth, async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ msg: 'Student not found' });
    res.json({ msg: 'Student deleted' });
  } catch (err) {
    handleError(err, res);
  }
});

module.exports = router;
