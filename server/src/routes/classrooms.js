const express = require('express');
const router = express.Router();
const {
  createClassroom, getClassrooms, getClassroom,
  updateClassroom, deleteClassroom, enrollStudent,
  removeStudent, searchStudents,
} = require('../controllers/classroomController');
const { protect, authorizeRoles } = require('../middleware/auth');

router.use(protect);

router.get('/students/search', authorizeRoles('instructor'), searchStudents);

router.route('/')
  .get(getClassrooms)
  .post(authorizeRoles('instructor'), createClassroom);

router.route('/:id')
  .get(getClassroom)
  .put(authorizeRoles('instructor'), updateClassroom)
  .delete(authorizeRoles('instructor'), deleteClassroom);

router.post('/:id/enroll', authorizeRoles('instructor'), enrollStudent);
router.delete('/:id/enroll/:studentId', authorizeRoles('instructor'), removeStudent);

module.exports = router;
