const router = require('express').Router();
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// My profile
router.get('/me', auth, async (req, res) => {
  const u = await User.findById(req.user.id).select('name email');
  if (!u) return res.status(404).json({ message: 'User not found' });
  res.json(u);
});

// Update my profile
router.put('/me', auth, async (req, res) => {
  try {
    const u = await User.findById(req.user.id);
    if (!u) return res.status(404).json({ message: 'User not found' });
    const { name, email, password } = req.body;
    if (name) u.name = name;
    if (email) {
      const e = email.toLowerCase();
      const taken = await User.findOne({ email: e, _id: { $ne: u._id } });
      if (taken) return res.status(400).json({ message: 'Email already used' });
      u.email = e;
    }
    if (password) {
      if (password.length < 6) return res.status(400).json({ message: 'Password min 6 characters' });
      u.password = await bcrypt.hash(password, 10);
    }
    await u.save();
    res.json({ user: { id: u._id, name: u.name } });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Delete my account (and my posts + comments)
router.delete('/me', auth, async (req, res) => {
  try {
    const posts = await Post.find({ author: req.user.id }).select('_id');
    await Comment.deleteMany({
      $or: [{ author: req.user.id }, { post: { $in: posts.map((p) => p._id) } }],
    });
    await Post.deleteMany({ author: req.user.id });
    await User.findByIdAndDelete(req.user.id);
    res.json({ message: 'Account deleted' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;