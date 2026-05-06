const express = require('express');
const router = express.Router();
const { markAttendance, getDashboard } = require('../controllers/attendanceController');

router.post('/attendance', markAttendance);
router.get('/dashboard', getDashboard);

module.exports = router;
