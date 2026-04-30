const express  = require('express');
const bcrypt   = require('bcryptjs');
const jwt      = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const { get, run } = require('../db');
const auth     = require('../middleware/auth');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// POST /api/auth/register
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password } = req.body;

    try {
      if (get('SELECT id FROM users WHERE email = ?', [email])) {
        return res.status(409).json({ error: 'An account with that email already exists.' });
      }

      const hashed = await bcrypt.hash(password, 12);
      run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashed]);

      const user  = get('SELECT id, name, email FROM users WHERE email = ?', [email]);
      const token = signToken(user);

      res.status(201).json({ token, user });
    } catch (err) {
      console.error('[register]', err);
      res.status(500).json({ error: 'Server error. Please try again.' });
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    try {
      const user = get('SELECT * FROM users WHERE email = ?', [email]);

      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const token = signToken(user);
      res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
    } catch (err) {
      console.error('[login]', err);
      res.status(500).json({ error: 'Server error. Please try again.' });
    }
  }
);

// GET /api/auth/me
router.get('/me', auth, (req, res) => {
  const user = get('SELECT id, name, email, created_at FROM users WHERE id = ?', [req.user.id]);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json({ user });
});

module.exports = router;