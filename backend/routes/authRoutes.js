const express = require('express');

const router = express.Router();

const authController = require('../controllers/authController');

const requireAuth = require('../middleware/authMiddleware');

// ── Register ─────────────────────────────

router.post(
  '/register',
  authController.register
);

// ── Login ────────────────────────────────

router.post(
  '/login',
  authController.login
);

// ── Logout ───────────────────────────────

router.post(
  '/logout',
  authController.logout
);

// ── Current User ─────────────────────────

router.get(
  '/me',
  requireAuth,
  authController.me
);

module.exports = router;