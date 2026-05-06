const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const sendSMS = require('../utils/sendSMS');

const STATUS_MAP = {
  1: 'IN_MORNING',
  2: 'OUT_SCHOOL',
  3: 'IN_EVENING',
  4: 'OUT_HOME',
};

// Helper: get start and end of today (IST-aware)
const getTodayRange = () => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  return { start, end };
};

// POST /api/attendance
const markAttendance = async (req, res) => {
  try {
    const { studentId } = req.body;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'studentId is required',
      });
    }

    // Find student
    const student = await Student.findOne({ studentId });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: `No student found with ID: ${studentId}`,
      });
    }

    const { start, end } = getTodayRange();

    // Get all today's records for this student, sorted by time
    const todayRecords = await Attendance.find({
      studentId,
      timestamp: { $gte: start, $lte: end },
    }).sort({ timestamp: 1 });

    const scanCount = todayRecords.length;

    // Block if already 4 scans done
    if (scanCount >= 4) {
      return res.status(400).json({
        success: false,
        message: "Today's 4 scans already completed for this student",
      });
    }

    // Block duplicate scan within 5 minutes
    if (scanCount > 0) {
      const lastScan = todayRecords[todayRecords.length - 1];
      const diffMs = Date.now() - new Date(lastScan.timestamp).getTime();
      const diffMins = diffMs / (1000 * 60);
      if (diffMins < 5) {
        const remaining = Math.ceil(5 - diffMins);
        return res.status(429).json({
          success: false,
          message: `Duplicate scan blocked. Please wait ${remaining} minute(s) before scanning again.`,
        });
      }
    }

    // Determine next scan number and status
    const nextScanNumber = scanCount + 1;
    const status = STATUS_MAP[nextScanNumber];

    // Save attendance
    const record = await Attendance.create({
      studentId,
      status,
      scanNumber: nextScanNumber,
      smsSent: false,
      timestamp: new Date(),
    });

    // Send SMS (non-blocking — attendance already saved)
    const smsSent = await sendSMS(student.parentNumber, status, student.name);

    // Update smsSent flag
    record.smsSent = smsSent;
    await record.save();

    // Find IN_MORNING timestamp for today (first scan)
    const inMorningRecord = todayRecords.find(r => r.status === 'IN_MORNING');
    const inTime = inMorningRecord
      ? inMorningRecord.timestamp
      : (status === 'IN_MORNING' ? record.timestamp : null);

    return res.status(201).json({
      success: true,
      message: `Attendance marked: ${status}`,
      data: {
        studentName: student.name,
        studentId: student.studentId,
        busNumber: student.busNumber,
        status,
        scanNumber: nextScanNumber,
        smsSent,
        timestamp: record.timestamp,
        inTime,
      },
    });
  } catch (error) {
    console.error('markAttendance error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

// GET /api/dashboard
const getDashboard = async (req, res) => {
  try {
    const { start, end } = getTodayRange();

    const [totalStudents, todayAttendance, recentLogs] = await Promise.all([
      Student.countDocuments(),
      Attendance.countDocuments({ timestamp: { $gte: start, $lte: end } }),
      Attendance.find({ timestamp: { $gte: start, $lte: end } })
        .sort({ timestamp: -1 })
        .limit(10)
        .lean(),
    ]);

    // Join student names for recent logs
    const studentIds = [...new Set(recentLogs.map((log) => log.studentId))];
    const students = await Student.find({ studentId: { $in: studentIds } })
      .select('studentId name busNumber')
      .lean();

    const studentMap = {};
    students.forEach((s) => {
      studentMap[s.studentId] = s;
    });

    const enrichedLogs = recentLogs.map((log) => ({
      ...log,
      studentName: studentMap[log.studentId]?.name || 'Unknown',
      busNumber: studentMap[log.studentId]?.busNumber || '-',
    }));

    return res.status(200).json({
      success: true,
      message: 'Dashboard data fetched',
      data: {
        totalStudents,
        todayAttendance,
        activeSystem: true,
        recentLogs: enrichedLogs,
      },
    });
  } catch (error) {
    console.error('getDashboard error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: ' + error.message,
    });
  }
};

module.exports = { markAttendance, getDashboard };
