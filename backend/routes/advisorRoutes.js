const express = require('express');

const router = express.Router();

const advisorController =
require('../controllers/advisorController');

const requireAuth =
require('../middleware/authMiddleware');

const {
  requireRole
} = require('../middleware/authMiddleware');


// ── LOGIN REQUIRED ─────────────────────────
router.use(requireAuth);


// ── PUBLIC AUTHENTICATED ROUTE ─────────────
router.get(
  '/all',
  advisorController.getAllAdvisors
);


// ── ADVISOR ONLY ROUTES ────────────────────
router.use(requireRole('advisor'));


// Advisor profile
router.get(
  '/profile',
  advisorController.getProfile
);

// View all students
router.get(
  '/students/all',
  advisorController.getAllStudents
);

// View assigned students
router.get(
  '/students',
  advisorController.getAssignedStudents
);

// Search students
router.get(
  '/students/search',
  advisorController.searchStudents
);

// Student details
router.get(
  '/students/:studentId',
  advisorController.getStudentDetails
);

// Assign student
router.post(
  '/students/:studentId/assign',
  advisorController.assignStudent
);

// Update student profile
router.patch(
  '/students/:studentId/profile',
  advisorController.updateStudentProfile
);

// Enroll student in course
router.post(
  '/students/:studentId/enroll',
  advisorController.enrollStudentInCourse
);

// Update course status
router.patch(
  '/students/:studentId/course/:courseCode',
  advisorController.updateStudentCourseStatus
);

// Update schedule
router.patch(
  '/students/:studentId/schedule',
  advisorController.updateStudentSchedule
);

module.exports = router;