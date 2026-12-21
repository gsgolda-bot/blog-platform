const router = require('express').Router();
const auth = require('../middleware/auth');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

const okImage = (img) => !img || img.startsWith('data:image/');

// Get all posts (with optional search)
router.get('/', async (req, res) => {
  try {
    const q = (req.query.search || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filter = q
      ? { $or: [{ title: { $regex: q, $options: 'i' } }, { categories: { $regex: q, $options: 'i' } }] }
      : {};
    const posts = await Post.find(filter).populate('author', 'name').sort({ createdAt: -1 });
    res.json(posts);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Get one post
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('author', 'name');
    if (!post) return res.status(404).json({ message: 'Post not found' });
    res.json(post);
  } catch (e) {
    res.status(404).json({ message: 'Post not found' });
  }
});

// Create post
router.post('/', auth, async (req, res) => {
  try {
    const { title, content, image, categories } = req.body;
    if (!title || !content) return res.status(400).json({ message: 'Title and content required' });
    if (!okImage(image)) return res.status(400).json({ message: 'Invalid image' });
    const post = await Post.create({
      title,
      content,
      image: image || '',
      categories: Array.isArray(categories) ? categories.slice(0, 5) : [],
      author: req.user.id,
    });
    res.status(201).json(post);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Edit post (owner only)
router.put('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.author.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not your post' });
    if (!okImage(req.body.image)) return res.status(400).json({ message: 'Invalid image' });
    post.title = req.body.title || post.title;
    post.content = req.body.content || post.content;
    if (req.body.image !== undefined) post.image = req.body.image;
    if (Array.isArray(req.body.categories)) post.categories = req.body.categories.slice(0, 5);
    await post.save();
    res.json(post);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Delete post (owner only) + its comments
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.author.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not your post' });
    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();
    res.json({ message: 'Post deleted' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Get comments
router.get('/:id/comments', async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.id })
      .populate('author', 'name')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Add comment
router.post('/:id/comments', auth, async (req, res) => {
  try {
    if (!req.body.text) return res.status(400).json({ message: 'Comment cannot be empty' });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found' });
    const comment = await Comment.create({ post: post._id, author: req.user.id, text: req.body.text });
    res.status(201).json(comment);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

// Delete comment (owner only)
router.delete('/comment/:cid', auth, async (req, res) => {
  try {
    const c = await Comment.findById(req.params.cid);
    if (!c) return res.status(404).json({ message: 'Comment not found' });
    if (c.author.toString() !== req.user.id)
      return res.status(403).json({ message: 'Not your comment' });
    await c.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;