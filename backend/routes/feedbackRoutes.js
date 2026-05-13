const express = require('express');

const router = express.Router();

const feedbackController =
require('../controllers/feedbackController');

const requireAuth =
require('../middleware/authMiddleware');

router.use(requireAuth);

router.post(
  '/',
  feedbackController.submitFeedback
);

module.exports = router;