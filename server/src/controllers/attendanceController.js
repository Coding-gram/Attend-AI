const Attendance = require('../models/Attendance');
const Classroom = require('../models/Classroom');

// @desc  Get attendance for a session
// @route GET /api/attendance/session/:sessionId
const getSessionAttendance = async (req, res) => {
  try {
    const records = await Attendance.find({ session: req.params.sessionId })
      .populate('student', 'name email studentId profilePhoto')
      .sort('student.name');

    res.json({ success: true, count: records.length, records });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Get attendance for a student
// @route GET /api/attendance/student/:studentId
const getStudentAttendance = async (req, res) => {
  try {
    const targetId = req.params.studentId === 'me' ? req.user._id : req.params.studentId;

    const records = await Attendance.find({ student: targetId })
      .populate('session', 'date topic status')
      .populate('classroom', 'name code')
      .sort('-date');

    // Compute stats
    const total = records.length;
    const present = records.filter((r) => r.status === 'present').length;
    const percentage = total ? Math.round((present / total) * 100) : 0;

    res.json({ success: true, records, stats: { total, present, absent: total - present, percentage } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Manual override attendance record
// @route PUT /api/attendance/:id
const updateAttendance = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['present', 'absent'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be present or absent' });
    }

    const record = await Attendance.findByIdAndUpdate(
      req.params.id,
      {
        status,
        markedBy: 'manual',
        overriddenBy: req.user._id,
        overriddenAt: new Date(),
      },
      { new: true }
    ).populate('student', 'name email studentId');

    if (!record) {
      return res.status(404).json({ success: false, message: 'Record not found' });
    }

    res.json({ success: true, record });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Get classroom attendance report
// @route GET /api/attendance/report?classroomId=&startDate=&endDate=
const getReport = async (req, res) => {
  try {
    const { classroomId, startDate, endDate, studentId } = req.query;
    const filter = {};

    if (classroomId) filter.classroom = classroomId;
    if (studentId) filter.student = studentId;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const records = await Attendance.find(filter)
      .populate('student', 'name email studentId')
      .populate('session', 'date topic')
      .populate('classroom', 'name code')
      .sort('-date');

    res.json({ success: true, count: records.length, records });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Dashboard stats for instructor
// @route GET /api/attendance/stats
const getDashboardStats = async (req, res) => {
  try {
    if (req.user.role === 'instructor') {
      const classrooms = await Classroom.find({ instructor: req.user._id }).select('_id name');
      const classroomIds = classrooms.map((c) => c._id);

      const totalSessions = await require('../models/Session').countDocuments({
        instructor: req.user._id,
      });
      const totalStudents = await require('../models/User').countDocuments({ role: 'student' });
      const todayStart = new Date(); todayStart.setHours(0, 0, 0, 0);
      const todaySessions = await require('../models/Session').countDocuments({
        instructor: req.user._id,
        date: { $gte: todayStart },
      });

      const attendanceRecords = await Attendance.find({ classroom: { $in: classroomIds } });
      const totalRecords = attendanceRecords.length;
      const presentRecords = attendanceRecords.filter((r) => r.status === 'present').length;
      const avgAttendance = totalRecords ? Math.round((presentRecords / totalRecords) * 100) : 0;

      return res.json({
        success: true,
        stats: { totalSessions, todaySessions, totalStudents, avgAttendance, classrooms: classrooms.length },
      });
    }

    // Student stats
    const records = await Attendance.find({ student: req.user._id });
    const total = records.length;
    const present = records.filter((r) => r.status === 'present').length;
    const percentage = total ? Math.round((present / total) * 100) : 0;

    res.json({ success: true, stats: { total, present, absent: total - present, percentage } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getSessionAttendance, getStudentAttendance, updateAttendance, getReport, getDashboardStats };
