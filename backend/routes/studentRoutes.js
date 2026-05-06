const express = require('express');
const router = express.Router();
const { addStudent, getAllStudents } = require('../controllers/studentController');

router.post('/add-student', addStudent);
router.get('/students', getAllStudents);

module.exports = router;
