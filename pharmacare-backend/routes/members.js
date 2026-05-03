const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { body, validationResult } = require('express-validator');
const { protect } = require('../middleware/auth');
const Member = require('../models/Member');

const router = express.Router();
router.use(protect);

const uploadDir = path.join(__dirname, '..', 'uploads', 'members');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const sanitized = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
    cb(null, `${Date.now()}-${sanitized}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/jpg'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG and PNG images are allowed')); 
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const handleValidationErrors = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  return null;
};

const memberValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 150 }),
  body('role').trim().notEmpty().withMessage('Role is required').isLength({ max: 100 }),
  body('email').trim().isEmail().withMessage('Valid email is required').isLength({ max: 150 }),
  body('phone').optional().trim().isLength({ max: 40 }),
  body('bio').optional().trim().isLength({ max: 500 }),
];

// GET /api/members
router.get('/', async (req, res) => {
  try {
    const members = await Member.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(members);
  } catch (err) {
    console.error('Get members error:', err);
    res.status(500).json({ message: 'Server error fetching members' });
  }
});

// GET /api/members/:id
router.get('/:id', async (req, res) => {
  try {
    const member = await Member.findOne({ _id: req.params.id, user: req.user._id });
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    res.json(member);
  } catch (err) {
    console.error('Get member error:', err);
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid member ID' });
    }
    res.status(500).json({ message: 'Server error fetching member' });
  }
});

// POST /api/members
router.post('/', upload.single('image'), memberValidation, async (req, res) => {
  const validationError = handleValidationErrors(req, res);
  if (validationError) return;

  if (!req.file) {
    return res.status(400).json({ message: 'Profile image is required' });
  }

  try {
    const { name, role, email, phone, bio } = req.body;
    const proto = req.headers['x-forwarded-proto'] || req.protocol;
    const imageUrl = `${proto}://${req.get('host')}/uploads/members/${req.file.filename}`;

    const member = await Member.create({
      user: req.user._id,
      name,
      role,
      email,
      phone: phone || '',
      bio: bio || '',
      imageUrl,
    });

    res.status(201).json(member);
  } catch (err) {
    console.error('Create member error:', err);
    res.status(500).json({ message: 'Server error creating member' });
  }
});

module.exports = router;
