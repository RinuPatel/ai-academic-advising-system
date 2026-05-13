const express = require('express');

const router = express.Router();

const appointmentController =
require('../controllers/appointmentController');

const requireAuth =
require('../middleware/authMiddleware');

router.use(requireAuth);

router.post(
  '/',
  appointmentController.createAppointment
);

module.exports = router;