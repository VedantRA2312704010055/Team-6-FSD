const express = require('express');
const { query, validationResult } = require('express-validator');
const User = require('../models/User');
const Member = require('../models/Member');

const router = express.Router();

const handleValidationErrors = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  return null;
};

// GET /api/member-lookup/members
// Browser-friendly lookup route for presentation.
router.get(
  '/members',
  [
    query('email')
      .customSanitizer((value) => String(value || '').trim().replace(/\s+/g, '+').toLowerCase())
      .isEmail()
      .withMessage('Valid email is required. Use URL-encoded email value.'),
    query('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    const validErr = handleValidationErrors(req, res);
    if (validErr) return;

    const email = String(req.query.email || '').trim().replace(/\s+/g, '+').toLowerCase();
    const password = String(req.query.password || '');

    try {
      const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const isMatch = await user.comparePassword(String(password));
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const members = await Member.find({ user: user._id }).sort({ createdAt: -1 });

      return res.json({
        message: 'Members fetched successfully',
        email: user.email,
        total: members.length,
        members,
      });
    } catch (err) {
      console.error('Member lookup error:', err);
      return res.status(500).json({ message: 'Server error fetching members' });
    }
  }
);

module.exports = router;