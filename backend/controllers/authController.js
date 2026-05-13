const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../config/db');
const { sendResetEmail } = require('../services/emailService');

// ── Helpers ─────────────────────────────────────────────

const findStudentByEmailWithPassword = async (email) => {
  const r = await db.query(
    'SELECT * FROM student WHERE email = $1',
    [email]
  );
  return r.rows[0];
};

const findStudentByEmail = async (email) => {
  const r = await db.query(
    'SELECT student_id, first_name, last_name, email, major, gpa FROM student WHERE email = $1',
    [email]
  );
  return r.rows[0];
};

const findAdvisorByEmailWithPassword = async (email) => {
  const r = await db.query(
    'SELECT * FROM advisor WHERE email = $1',
    [email]
  );
  return r.rows[0];
};

const findAdvisorByEmail = async (email) => {
  const r = await db.query(
    'SELECT advisor_id, first_name, last_name, email, department FROM advisor WHERE email = $1',
    [email]
  );
  return r.rows[0];
};

// ── Register Student ────────────────────────────────────

exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, major, gpa } = req.body;

    if (!firstName || !lastName || !email || !password || !major) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    const existing = await findStudentByEmailWithPassword(email);

    if (existing) {
      return res.status(409).json({
        message: 'Email already exists'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await db.query(
      `INSERT INTO student
      (first_name, last_name, email, password, major, gpa)
      VALUES ($1,$2,$3,$4,$5,$6)
      RETURNING student_id`,
      [
        firstName,
        lastName,
        email,
        hashedPassword,
        major,
        gpa || null
      ]
    );

    res.status(201).json({
      message: 'Registered successfully',
      userId: result.rows[0].student_id
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Internal server error'
    });
  }
};

// ── Login ───────────────────────────────────────────────

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    let user = await findStudentByEmailWithPassword(email);
    let role = 'student';

    if (!user) {
      user = await findAdvisorByEmailWithPassword(email);
      role = 'advisor';
    }

    if (!user) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    const valid = await bcrypt.compare(
      password,
      user.password
    );

    if (!valid) {
      return res.status(401).json({
        message: 'Invalid credentials'
      });
    }

    req.session.userId =
      role === 'student'
        ? user.student_id
        : user.advisor_id;

    req.session.role = role;

    delete user.password;

    res.json({
      message: 'Login success',
      user: {
        ...user,
        role
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Internal server error'
    });
  }
};

// ── Logout ──────────────────────────────────────────────

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');

    res.json({
      message: 'Logged out successfully'
    });
  });
};

// ── Me ──────────────────────────────────────────────────

exports.me = async (req, res) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({
        message: 'Not authenticated'
      });
    }

    res.json(req.user);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Internal server error'
    });
  }
};