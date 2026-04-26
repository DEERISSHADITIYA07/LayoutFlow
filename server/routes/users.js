const express = require('express');
const router = express.Router();
const User = require('../models/User');

const isAuth = (req, res, next) => {
  if (req.user) return next();
  res.status(401).json({ message: 'Not authenticated' });
};

const isManager = (req, res, next) => {
  if (req.user && (req.user.role === 'manager' || req.user.role === 'admin')) return next();
  res.status(403).json({ message: 'Not authorized' });
};

// GET all users
router.get('/', isAuth, isManager, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET engineers only
router.get('/engineers', isAuth, isManager, async (req, res) => {
  try {
    const engineers = await User.find({ role: 'engineer' });
    res.json(engineers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH update role
router.patch('/:id/role', isAuth, isManager, async (req, res) => {
  try {
    const { role } = req.body;
    if (!['pending', 'engineer', 'manager', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );
    res.json(user);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE user
router.delete('/:id', isAuth, isManager, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;