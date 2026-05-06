const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
    },
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      unique: true,
      trim: true,
      // Phase 2: This will be the NFC card UID (MIFARE Classic 1K)
    },
    busNumber: {
      type: String,
      required: [true, 'Bus number is required'],
      trim: true,
    },
    class: {
      type: String,
      required: [true, 'Class is required'],
      trim: true,
    },
    parentNumber: {
      type: String,
      required: [true, 'Parent number is required'],
      match: [/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian mobile number'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);
