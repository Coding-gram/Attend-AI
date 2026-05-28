const path = require('path');
const Session = require('../models/Session');
const Classroom = require('../models/Classroom');
const Attendance = require('../models/Attendance');
const { recognizeFaces } = require('../services/geminiService');

// @desc  Create a new session
// @route POST /api/sessions
const createSession = async (req, res) => {
  try {
    const { classroomId, topic, date } = req.body;

    const classroom = await Classroom.findOne({ _id: classroomId, instructor: req.user._id });
    if (!classroom) {
      return res.status(404).json({ success: false, message: 'Classroom not found' });
    }

    const session = await Session.create({
      classroom: classroomId,
      instructor: req.user._id,
      topic,
      date: date ? new Date(date) : new Date(),
    });

    res.status(201).json({ success: true, session });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Upload classroom image and trigger Gemini AI
// @route POST /api/sessions/:id/upload
const uploadAndProcess = async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, instructor: req.user._id });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image uploaded' });
    }

    // Update session with image
    session.classroomImage = req.file.filename;
    session.status = 'processing';
    await session.save();

    // Fetch classroom with enrolled students + profile photos
    const classroom = await Classroom.findById(session.classroom).populate(
      'enrolledStudents',
      'name profilePhoto _id'
    );

    if (!classroom.enrolledStudents.length) {
      session.status = 'processed';
      session.aiResult = [];
      await session.save();
      return res.json({
        success: true,
        message: 'No enrolled students in this classroom',
        session,
      });
    }

    // Run Gemini face recognition
    const classroomImagePath = path.join(
      __dirname,
      '../../uploads/sessions',
      req.file.filename
    );

    const aiResult = await recognizeFaces(classroomImagePath, classroom.enrolledStudents);

    session.aiResult = aiResult;
    session.status = 'processed';
    session.aiProcessedAt = new Date();
    await session.save();

    res.json({
      success: true,
      message: 'AI processing complete',
      session,
      aiResult,
    });
  } catch (err) {
    console.error(err);
    // Mark session as failed
    await Session.findByIdAndUpdate(req.params.id, { status: 'failed' });
    res.status(500).json({ success: false, message: 'Processing failed: ' + err.message });
  }
};

// @desc  Confirm AI results and save attendance records
// @route POST /api/sessions/:id/confirm
const confirmSession = async (req, res) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, instructor: req.user._id });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    // Use overridden results from body if provided, else use aiResult
    const results = req.body.results || session.aiResult;

    // Delete existing attendance records for this session (re-confirm)
    await Attendance.deleteMany({ session: session._id });

    // Create attendance records
    const attendanceRecords = results.map((r) => ({
      session: session._id,
      student: r.studentId,
      classroom: session.classroom,
      date: session.date,
      status: r.present ? 'present' : 'absent',
      seatArea: r.seatArea,
      confidence: r.confidence,
      markedBy: r.markedBy || 'ai',
      overriddenBy: r.markedBy === 'manual' ? req.user._id : null,
      overriddenAt: r.markedBy === 'manual' ? new Date() : null,
    }));

    await Attendance.insertMany(attendanceRecords);

    session.status = 'confirmed';
    session.confirmedAt = new Date();
    session.aiResult = results;
    await session.save();

    res.json({ success: true, message: 'Attendance confirmed', session });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Get all sessions
// @route GET /api/sessions
const getSessions = async (req, res) => {
  try {
    let query;
    if (req.user.role === 'instructor') {
      query = Session.find({ instructor: req.user._id });
    } else {
      // Student: sessions from classrooms they're enrolled in
      const classrooms = await Classroom.find({ enrolledStudents: req.user._id }).select('_id');
      const classroomIds = classrooms.map((c) => c._id);
      query = Session.find({ classroom: { $in: classroomIds } });
    }

    const sessions = await query
      .populate('classroom', 'name code')
      .populate('instructor', 'name')
      .sort('-date')
      .limit(50);

    res.json({ success: true, count: sessions.length, sessions });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Get single session
// @route GET /api/sessions/:id
const getSession = async (req, res) => {
  try {
    const session = await Session.findById(req.params.id)
      .populate('classroom', 'name code rows cols enrolledStudents')
      .populate('instructor', 'name email');

    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }

    res.json({ success: true, session });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Delete session
// @route DELETE /api/sessions/:id
const deleteSession = async (req, res) => {
  try {
    const session = await Session.findOneAndDelete({ _id: req.params.id, instructor: req.user._id });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Session not found' });
    }
    await Attendance.deleteMany({ session: req.params.id });
    res.json({ success: true, message: 'Session deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { createSession, uploadAndProcess, confirmSession, getSessions, getSession, deleteSession };
