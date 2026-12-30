const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

function signAccessToken(user) {
  return jwt.sign(
    { sub: String(user._id), email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
}

router.post('/register', async (req, res) => {
  try {
    const { email, displayName, password, role, preferences } = req.body;
    if (!email || !displayName || !password) {
      return res.status(400).json({ error: 'email, displayName, and password are required' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const safeRole = ['viewer', 'planner', 'leader'].includes(role) ? role : 'planner';
    const user = await User.create({
      email,
      displayName,
      passwordHash,
      role: safeRole,
      preferences,
    });
    return res.status(201).json({
      userId: user._id,
      email: user.email,
      role: user.role,
      accessToken: signAccessToken(user),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });
    if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    return res.json({
      userId: user._id,
      email: user.email,
      role: user.role,
      accessToken: signAccessToken(user),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;