const express = require('express');
const router = express.Router();
const {
  createSession, uploadAndProcess, confirmSession,
  getSessions, getSession, deleteSession,
} = require('../controllers/sessionController');
const { protect, authorizeRoles } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(protect);

router.route('/')
  .get(getSessions)
  .post(authorizeRoles('instructor'), createSession);

router.route('/:id')
  .get(getSession)
  .delete(authorizeRoles('instructor'), deleteSession);

router.post('/:id/upload', authorizeRoles('instructor'), upload.single('classroomImage'), uploadAndProcess);
router.post('/:id/confirm', authorizeRoles('instructor'), confirmSession);

module.exports = router;
