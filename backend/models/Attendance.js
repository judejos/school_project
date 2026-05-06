const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['IN_MORNING', 'OUT_SCHOOL', 'IN_EVENING', 'OUT_HOME'],
      required: true,
    },
    scanNumber: {
      type: Number,
      enum: [1, 2, 3, 4],
      required: true,
    },
    smsSent: {
      type: Boolean,
      default: false,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for faster daily queries
attendanceSchema.index({ studentId: 1, timestamp: 1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
