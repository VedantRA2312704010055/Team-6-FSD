const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Member = require('../models/Member');

// ─── Multer Storage Configuration ────────────────────────────────────────────
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp/;
  const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mime = allowedTypes.test(file.mimetype);
  if (ext && mime) cb(null, true);
  else cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// ─── GET /api/members ─────────────────────────────────────────────────────────
// Retrieves all team members
router.get('/', async (req, res) => {
  try {
    const members = await Member.find().sort({ createdAt: -1 });
    res.json({ success: true, count: members.length, data: members });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// ─── GET /api/members/:id ─────────────────────────────────────────────────────
// Fetch details of a single member using their ID
router.get('/:id', async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    if (!member)
      return res.status(404).json({ success: false, message: 'Member not found' });
    res.json({ success: true, data: member });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// ─── POST /api/members ────────────────────────────────────────────────────────
// Add a new team member (with optional image upload)
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { name, role, email, phone, registrationNumber, bio } = req.body;

    if (!name || !role || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name, role, and email are required.',
      });
    }

    const member = await Member.create({
      name,
      role,
      email,
      phone: phone || '',
      registrationNumber: registrationNumber || '',
      bio: bio || '',
      image: req.file ? req.file.filename : '',
    });

    res.status(201).json({ success: true, data: member });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ success: false, message: 'Email already exists.' });
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

// ─── DELETE /api/members/:id ──────────────────────────────────────────────────
// Delete a member and their uploaded image
router.delete('/:id', async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    if (!member)
      return res.status(404).json({ success: false, message: 'Member not found' });

    if (member.image) {
      const imgPath = path.join(uploadsDir, member.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await member.deleteOne();
    res.json({ success: true, message: 'Member deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
});

module.exports = router;
