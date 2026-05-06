const Student = require('../models/Student');

// POST /api/add-student
const addStudent = async (req, res) => {
  try {
    const { name, studentId, busNumber, class: studentClass, parentNumber } = req.body;

    if (!name || !studentId || !busNumber || !studentClass || !parentNumber) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    // Check duplicate studentId
    const existing = await Student.findOne({ studentId });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `Student with ID "${studentId}" already exists`,
      });
    }

    const student = await Student.create({
      name,
      studentId,
      busNumber,
      class: studentClass,
      parentNumber,
    });

    return res.status(201).json({
      success: true,
      message: 'Student added successfully',
      data: student,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Student ID already exists',
      });
    }
    console.error('addStudent error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// GET /api/students
const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      message: 'Students fetched successfully',
      data: students,
    });
  } catch (error) {
    console.error('getAllStudents error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

module.exports = { addStudent, getAllStudents };
