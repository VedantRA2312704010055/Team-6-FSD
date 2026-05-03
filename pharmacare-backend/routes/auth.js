const express = require('express');
const { body, validationResult } = require('express-validator');
const crypto = require('crypto');
const User = require('../models/User');
const { protect, generateToken } = require('../middleware/auth');
const { isMailerConfigured, sendEmail } = require('../utils/mailer');

const router = express.Router();

// ─── Helper ───────────────────────────────────────────────────────────────────
const handleValidationErrors = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  return null;
};

const generateOtp = () => `${Math.floor(100000 + Math.random() * 900000)}`;

const hashOtp = (otp) => crypto.createHash('sha256').update(otp).digest('hex');
const isProduction = String(process.env.NODE_ENV || '').toLowerCase() === 'production';

// ─── POST /api/auth/register ──────────────────────────────────────────────────
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }).withMessage('Name too long'),
    body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res) => {
    const validErr = handleValidationErrors(req, res);
    if (validErr) return;

    try {
      const { name, email, password } = req.body;
      const existing = await User.findOne({ email });
      if (existing && existing.emailVerified) {
        return res.status(400).json({ message: 'An account with this email already exists' });
      }

      const otp = generateOtp();
      const otpHash = hashOtp(otp);
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

      if (existing && !existing.emailVerified) {
        existing.name = name;
        existing.password = password;
        existing.emailVerificationOtpHash = otpHash;
        existing.emailVerificationOtpExpires = otpExpiry;
        await existing.save();
      } else {
        await User.create({
          name,
          email,
          password,
          emailVerified: false,
          emailVerificationOtpHash: otpHash,
          emailVerificationOtpExpires: otpExpiry,
        });
      }

      const mailerReady = isMailerConfigured();
      if (!mailerReady && isProduction) {
        return res.status(500).json({
          message: 'Email verification is not configured on server. Please contact admin.',
        });
      }

      if (mailerReady) {
        await sendEmail({
          to: email,
          subject: 'PharmaCare Email Verification OTP',
          text: `Your OTP for PharmaCare registration is ${otp}. It is valid for 10 minutes.`,
          html: `<p>Your OTP for PharmaCare registration is <strong>${otp}</strong>.</p><p>This OTP is valid for 10 minutes.</p>`,
        });
      }

      res.status(200).json({
        message: mailerReady
          ? 'OTP sent to your email. Please verify to complete registration.'
          : 'SMTP is not configured. Use the OTP shown below to verify your account in development mode.',
        email,
        ...(mailerReady ? {} : { devOtp: otp }),
      });
    } catch (err) {
      console.error('Register error:', err);
      res.status(500).json({ message: 'Server error during registration' });
    }
  }
);

// ─── POST /api/auth/verify-email ─────────────────────────────────────────────
router.post(
  '/verify-email',
  [
    body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail(),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
  ],
  async (req, res) => {
    const validErr = handleValidationErrors(req, res);
    if (validErr) return;

    try {
      const { email, otp } = req.body;
      const user = await User.findOne({ email }).select('+emailVerificationOtpHash +emailVerificationOtpExpires');

      if (!user) {
        return res.status(404).json({ message: 'No account found for this email' });
      }

      if (user.emailVerified) {
        return res.status(400).json({ message: 'Email is already verified. Please login.' });
      }

      if (!user.emailVerificationOtpHash || !user.emailVerificationOtpExpires) {
        return res.status(400).json({ message: 'OTP not found. Please request a new OTP.' });
      }

      if (new Date() > user.emailVerificationOtpExpires) {
        return res.status(400).json({ message: 'OTP has expired. Please request a new OTP.' });
      }

      const incomingHash = hashOtp(otp);
      if (incomingHash !== user.emailVerificationOtpHash) {
        return res.status(400).json({ message: 'Invalid OTP' });
      }

      user.emailVerified = true;
      user.emailVerificationOtpHash = null;
      user.emailVerificationOtpExpires = null;
      await user.save();

      const token = generateToken(user._id);
      res.json({
        message: 'Email verified successfully',
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          notifications: user.notifications,
        },
      });
    } catch (err) {
      console.error('Verify email OTP error:', err);
      res.status(500).json({ message: 'Server error verifying email' });
    }
  }
);

// ─── POST /api/auth/resend-otp ───────────────────────────────────────────────
router.post(
  '/resend-otp',
  [body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail()],
  async (req, res) => {
    const validErr = handleValidationErrors(req, res);
    if (validErr) return;

    try {
      const { email } = req.body;
      const user = await User.findOne({ email }).select('+emailVerificationOtpHash +emailVerificationOtpExpires');

      if (!user) {
        return res.status(404).json({ message: 'No account found for this email' });
      }

      if (user.emailVerified) {
        return res.status(400).json({ message: 'Email is already verified. Please login.' });
      }

      const otp = generateOtp();
      user.emailVerificationOtpHash = hashOtp(otp);
      user.emailVerificationOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();

      const mailerReady = isMailerConfigured();
      if (!mailerReady && isProduction) {
        return res.status(500).json({
          message: 'Email verification is not configured on server. Please contact admin.',
        });
      }

      if (mailerReady) {
        await sendEmail({
          to: email,
          subject: 'PharmaCare Email Verification OTP (Resent)',
          text: `Your OTP for PharmaCare registration is ${otp}. It is valid for 10 minutes.`,
          html: `<p>Your OTP for PharmaCare registration is <strong>${otp}</strong>.</p><p>This OTP is valid for 10 minutes.</p>`,
        });
      }

      res.json({
        message: mailerReady
          ? 'OTP resent successfully'
          : 'SMTP is not configured. OTP regenerated for development mode.',
        ...(mailerReady ? {} : { devOtp: otp }),
      });
    } catch (err) {
      console.error('Resend OTP error:', err);
      res.status(500).json({ message: 'Server error resending OTP' });
    }
  }
);

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    const validErr = handleValidationErrors(req, res);
    if (validErr) return;

    try {
      const { email, password } = req.body;

      // Find user with password
      const user = await User.findOne({ email }).select('+password');
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      if (!user.emailVerified) {
        return res.status(401).json({ message: 'Please verify your email with OTP before login' });
      }

      // Compare password
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password' });
      }

      const token = generateToken(user._id);

      res.json({
        message: 'Login successful',
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          notifications: user.notifications,
        },
      });
    } catch (err) {
      console.error('Login error:', err);
      res.status(500).json({ message: 'Server error during login' });
    }
  }
);

// ─── POST /api/auth/forgot-password ─────────────────────────────────────────────
router.post(
  '/forgot-password',
  [body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail()],
  async (req, res) => {
    const validErr = handleValidationErrors(req, res);
    if (validErr) return;

    try {
      const { email } = req.body;
      const user = await User.findOne({ email });

      if (!user) {
        return res.status(404).json({ message: 'No account found for this email' });
      }

      const otp = generateOtp();
      user.resetPasswordOtpHash = hashOtp(otp);
      user.resetPasswordOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
      await user.save();

      const mailerReady = isMailerConfigured();
      if (!mailerReady && isProduction) {
        return res.status(500).json({
          message: 'Email verification is not configured on server. Please contact admin.',
        });
      }

      if (mailerReady) {
        await sendEmail({
          to: email,
          subject: 'PharmaCare Password Reset OTP',
          text: `Your OTP to reset your password is ${otp}. It is valid for 10 minutes.`,
          html: `<p>Your OTP to reset your password is <strong>${otp}</strong>.</p><p>This OTP is valid for 10 minutes.</p>`,
        });
      }

      res.json({
        message: mailerReady
          ? 'Password reset OTP sent successfully'
          : 'SMTP is not configured. OTP generated for development mode.',
        ...(mailerReady ? {} : { devOtp: otp }),
      });
    } catch (err) {
      console.error('Forgot password error:', err);
      res.status(500).json({ message: 'Server error processing forgot password request' });
    }
  }
);

// ─── POST /api/auth/reset-password ──────────────────────────────────────────────
router.post(
  '/reset-password',
  [
    body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail(),
    body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
    body('newPassword').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res) => {
    const validErr = handleValidationErrors(req, res);
    if (validErr) return;

    try {
      const { email, otp, newPassword } = req.body;
      const user = await User.findOne({ email }).select('+resetPasswordOtpHash +resetPasswordOtpExpires');

      if (!user) {
        return res.status(404).json({ message: 'No account found for this email' });
      }

      if (!user.resetPasswordOtpHash || !user.resetPasswordOtpExpires) {
        return res.status(400).json({ message: 'OTP not found. Please request a new OTP.' });
      }

      if (new Date() > user.resetPasswordOtpExpires) {
        return res.status(400).json({ message: 'OTP has expired. Please request a new OTP.' });
      }

      const incomingHash = hashOtp(otp);
      if (incomingHash !== user.resetPasswordOtpHash) {
        return res.status(400).json({ message: 'Invalid OTP' });
      }

      // If they reset their password, they are also effectively verified
      user.emailVerified = true;
      user.emailVerificationOtpHash = null;
      user.emailVerificationOtpExpires = null;
      
      user.password = newPassword;
      user.resetPasswordOtpHash = null;
      user.resetPasswordOtpExpires = null;
      await user.save();

      res.json({ message: 'Password reset successfully. You can now login.' });
    } catch (err) {
      console.error('Reset password error:', err);
      res.status(500).json({ message: 'Server error resetting password' });
    }
  }
);

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      notifications: user.notifications,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── PUT /api/auth/profile ────────────────────────────────────────────────────
router.put(
  '/profile',
  protect,
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
    body('email').isEmail().withMessage('Please enter a valid email').normalizeEmail(),
  ],
  async (req, res) => {
    const validErr = handleValidationErrors(req, res);
    if (validErr) return;

    try {
      const { name, email, phone } = req.body;

      // Check if email is taken by another user
      if (email !== req.user.email) {
        const existing = await User.findOne({ email });
        if (existing) {
          return res.status(400).json({ message: 'Email already in use' });
        }
      }

      const user = await User.findByIdAndUpdate(
        req.user._id,
        { name, email, phone: phone || '' },
        { new: true, runValidators: true }
      );

      res.json({
        message: 'Profile updated successfully',
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          notifications: user.notifications,
        },
      });
    } catch (err) {
      console.error('Profile update error:', err);
      res.status(500).json({ message: 'Server error updating profile' });
    }
  }
);

// ─── PUT /api/auth/password ───────────────────────────────────────────────────
router.put(
  '/password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
  ],
  async (req, res) => {
    const validErr = handleValidationErrors(req, res);
    if (validErr) return;

    try {
      const { currentPassword, newPassword } = req.body;

      // Get user with password
      const user = await User.findById(req.user._id).select('+password');
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' });
      }

      user.password = newPassword;
      await user.save();

      res.json({ message: 'Password updated successfully' });
    } catch (err) {
      console.error('Password update error:', err);
      res.status(500).json({ message: 'Server error updating password' });
    }
  }
);

// ─── PUT /api/auth/notifications ─────────────────────────────────────────────
router.put('/notifications', protect, async (req, res) => {
  try {
    const { medicineReminders, expiryAlerts, weeklyReport, emailNotifications } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        notifications: {
          medicineReminders: Boolean(medicineReminders),
          expiryAlerts: Boolean(expiryAlerts),
          weeklyReport: Boolean(weeklyReport),
          emailNotifications: Boolean(emailNotifications),
        },
      },
      { new: true }
    );

    res.json({ message: 'Notifications updated', notifications: user.notifications });
  } catch (err) {
    console.error('Notifications update error:', err);
    res.status(500).json({ message: 'Server error updating notifications' });
  }
});

module.exports = router;
