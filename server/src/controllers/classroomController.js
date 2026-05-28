const Classroom = require('../models/Classroom');
const User = require('../models/User');

// @desc  Create classroom
// @route POST /api/classrooms
const createClassroom = async (req, res) => {
  try {
    const { name, code, department, capacity, rows, cols, description, schedule } = req.body;

    const existing = await Classroom.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Classroom code already exists' });
    }

    const classroom = await Classroom.create({
      name,
      code: code.toUpperCase(),
      department,
      capacity: capacity || rows * cols,
      rows,
      cols,
      description,
      schedule,
      instructor: req.user._id,
    });

    res.status(201).json({ success: true, classroom });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Get all classrooms (instructor: own | student: enrolled)
// @route GET /api/classrooms
const getClassrooms = async (req, res) => {
  try {
    let query;
    if (req.user.role === 'instructor') {
      query = Classroom.find({ instructor: req.user._id })
        .populate('instructor', 'name email')
        .populate('enrolledStudents', 'name email studentId profilePhoto');
    } else {
      query = Classroom.find({ enrolledStudents: req.user._id })
        .populate('instructor', 'name email')
        .populate('enrolledStudents', 'name email studentId profilePhoto');
    }

    const classrooms = await query.sort('-createdAt');
    res.json({ success: true, count: classrooms.length, classrooms });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Get single classroom
// @route GET /api/classrooms/:id
const getClassroom = async (req, res) => {
  try {
    const classroom = await Classroom.findById(req.params.id)
      .populate('instructor', 'name email')
      .populate('enrolledStudents', 'name email studentId profilePhoto');

    if (!classroom) {
      return res.status(404).json({ success: false, message: 'Classroom not found' });
    }

    res.json({ success: true, classroom });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Update classroom
// @route PUT /api/classrooms/:id
const updateClassroom = async (req, res) => {
  try {
    const classroom = await Classroom.findOne({ _id: req.params.id, instructor: req.user._id });
    if (!classroom) {
      return res.status(404).json({ success: false, message: 'Classroom not found' });
    }

    const fields = ['name', 'department', 'capacity', 'rows', 'cols', 'description', 'schedule', 'isActive'];
    fields.forEach((f) => { if (req.body[f] !== undefined) classroom[f] = req.body[f]; });

    await classroom.save();
    res.json({ success: true, classroom });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Delete classroom
// @route DELETE /api/classrooms/:id
const deleteClassroom = async (req, res) => {
  try {
    const classroom = await Classroom.findOneAndDelete({ _id: req.params.id, instructor: req.user._id });
    if (!classroom) {
      return res.status(404).json({ success: false, message: 'Classroom not found' });
    }
    res.json({ success: true, message: 'Classroom deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Enroll student in classroom
// @route POST /api/classrooms/:id/enroll
const enrollStudent = async (req, res) => {
  try {
    const { studentId } = req.body; // MongoDB _id of the student
    const classroom = await Classroom.findOne({ _id: req.params.id, instructor: req.user._id });
    if (!classroom) {
      return res.status(404).json({ success: false, message: 'Classroom not found' });
    }

    const student = await User.findOne({ _id: studentId, role: 'student' });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    if (classroom.enrolledStudents.includes(studentId)) {
      return res.status(409).json({ success: false, message: 'Student already enrolled' });
    }

    if (classroom.enrolledStudents.length >= classroom.capacity) {
      return res.status(400).json({ success: false, message: 'Classroom is at full capacity' });
    }

    classroom.enrolledStudents.push(studentId);
    await classroom.save();

    res.json({ success: true, message: 'Student enrolled successfully', classroom });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Remove student from classroom
// @route DELETE /api/classrooms/:id/enroll/:studentId
const removeStudent = async (req, res) => {
  try {
    const classroom = await Classroom.findOne({ _id: req.params.id, instructor: req.user._id });
    if (!classroom) {
      return res.status(404).json({ success: false, message: 'Classroom not found' });
    }

    classroom.enrolledStudents = classroom.enrolledStudents.filter(
      (id) => id.toString() !== req.params.studentId
    );
    await classroom.save();

    res.json({ success: true, message: 'Student removed', classroom });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Get all students (for enrollment search)
// @route GET /api/classrooms/students/search
const searchStudents = async (req, res) => {
  try {
    const { q } = req.query;
    const filter = { role: 'student' };
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { studentId: { $regex: q, $options: 'i' } },
      ];
    }
    const students = await User.find(filter).select('name email studentId profilePhoto department').limit(20);
    res.json({ success: true, students });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { createClassroom, getClassrooms, getClassroom, updateClassroom, deleteClassroom, enrollStudent, removeStudent, searchStudents };
