const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  roll: { type: Number, required: true, unique: true, min: 1 },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  phone: { type: String, required: true, unique: true, trim: true, match: [/^\+?[0-9]{7,15}$/, 'Phone must be 7-15 digits, optionally starting with +'] },
  age: { type: Number, required: true, min: 1, max: 120 },
  course: { type: String, required: true, trim: true },
});

module.exports = mongoose.model('Student', studentSchema);
