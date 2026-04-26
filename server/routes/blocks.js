const express = require('express');
const router = express.Router();
const Block = require('../models/Block');

const isAuth = (req, res, next) => {
  if (req.user) return next();
  res.status(401).json({ message: 'Not authenticated' });
};

const isManager = (req, res, next) => {
  if (req.user && (req.user.role === 'manager' || req.user.role === 'admin')) return next();
  res.status(403).json({ message: 'Not authorized' });
};

// GET all blocks
router.get('/', isAuth, async (req, res) => {
  try {
    const filter = req.user.role === 'engineer' ? { assignedTo: req.user._id } : {};
    const blocks = await Block.find(filter)
      .populate('assignedTo', 'name email')
      .populate('history.by', 'name');
    res.json(blocks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET dashboard stats
router.get('/stats', isAuth, async (req, res) => {
  try {
    const filter = req.user.role === 'engineer' ? { assignedTo: req.user._id } : {};
    const blocks = await Block.find(filter);
    const byStage = {};
    const stages = ['Not Started','In Progress','DRC','LVS','Review','Completed'];
    stages.forEach(s => byStage[s] = blocks.filter(b => b.status === s).length);
    const totalEst = blocks.reduce((a,b) => a + (b.estimatedHours||0), 0);
    const totalActual = blocks.reduce((a,b) => a + (b.actualHours||0), 0);
    const unassigned = blocks.filter(b => !b.assignedTo).length;
    res.json({ total: blocks.length, byStage, totalEst, totalActual, unassigned, completed: byStage['Completed'], pendingReview: byStage['Review'] });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create block
router.post('/', isAuth, isManager, async (req, res) => {
  try {
    const factors = { Simple: 1, Medium: 1.5, Complex: 2.5, Critical: 4 };
    const estimatedHours = (req.body.baseHours || 8) * (factors[req.body.complexity] || 1);
    const block = new Block({
      ...req.body, estimatedHours, createdBy: req.user._id,
      history: [{ from: null, to: 'Not Started', by: req.user._id, comment: 'Block created' }]
    });
    await block.save();
    res.status(201).json(block);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH update status
router.patch('/:id/status', isAuth, async (req, res) => {
  try {
    const block = await Block.findById(req.params.id);
    if (!block) return res.status(404).json({ message: 'Block not found' });
    const { status, comment, actualHours } = req.body;
    block.history.push({ from: block.status, to: status, by: req.user._id, comment: comment || '' });
    block.status = status;
    if (comment) block.rejectionComment = comment;
    if (actualHours) block.actualHours = actualHours;
    await block.save();
    await block.populate('assignedTo', 'name email');
    await block.populate('history.by', 'name');
    res.json(block);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH assign engineer
router.patch('/:id/assign', isAuth, isManager, async (req, res) => {
  try {
    const block = await Block.findById(req.params.id);
    block.assignedTo = req.body.engineerId;
    block.history.push({ from: block.status, to: block.status, by: req.user._id, comment: `Assigned to engineer` });
    await block.save();
    await block.populate('assignedTo', 'name email');
    res.json(block);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH log actual hours
router.patch('/:id/hours', isAuth, async (req, res) => {
  try {
    const block = await Block.findByIdAndUpdate(req.params.id, { actualHours: req.body.actualHours }, { new: true }).populate('assignedTo', 'name email');
    res.json(block);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE block
router.delete('/:id', isAuth, isManager, async (req, res) => {
  try {
    await Block.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;