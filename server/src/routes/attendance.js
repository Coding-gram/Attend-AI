const express = require('express');
const router = express.Router();
const {
  getSessionAttendance, getStudentAttendance,
  updateAttendance, getReport, getDashboardStats,
} = require('../controllers/attendanceController');
const { protect, authorizeRoles } = require('../middleware/auth');

router.use(protect);

router.get('/stats', getDashboardStats);
router.get('/report', authorizeRoles('instructor'), getReport);
router.get('/session/:sessionId', getSessionAttendance);
router.get('/student/:studentId', getStudentAttendance);
router.put('/:id', authorizeRoles('instructor'), updateAttendance);

module.exports = router;
