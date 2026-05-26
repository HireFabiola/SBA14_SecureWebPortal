const router = require('express').Router();
const Bookmark = require('../models/Bookmark');
const { authMiddleware } = require('../utils/auth');

// SECURITY:
// Apply authentication middleware to ALL bookmark routes.
// User must be logged in before they can access bookmarks.
router.use(authMiddleware);

// POST /api/bookmarks - Create a bookmark for logged-in user
router.post('/', async (req, res) => {
  try {
    const bookmark = await Bookmark.create({
      ...req.body,

      // SECURITY:
      // Attach bookmark ownership to the logged-in user's _id.
      user: req.user._id,
    });

    res.status(201).json(bookmark);
  } catch (err) {
    res.status(400).json({
      message: 'Failed to create bookmark.',
      error: err.message,
    });
  }
});

// GET /api/bookmarks - Get all bookmarks owned by logged-in user
router.get('/', async (req, res) => {
  try {
    // SECURITY:
    // Only return bookmarks where user matches logged-in user's _id.
    const bookmarks = await Bookmark.find({
      user: req.user._id,
    });

    res.json(bookmarks);
  } catch (err) {
    res.status(500).json({
      message: 'Failed to get bookmarks.',
      error: err.message,
    });
  }
});

// GET /api/bookmarks/:id - Get one bookmark if owned by logged-in user
router.get('/:id', async (req, res) => {
  try {
    const bookmark = await Bookmark.findById(req.params.id);

    if (!bookmark) {
      return res.status(404).json({
        message: 'No bookmark found with this id.',
      });
    }

    // SECURITY:
    // Confirm bookmark belongs to logged-in user before returning it.
    if (bookmark.user.toString() !== req.user._id) {
      return res.status(403).json({
        message: 'User is not authorized to view this bookmark.',
      });
    }

    res.json(bookmark);
  } catch (err) {
    res.status(500).json({
      message: 'Failed to get bookmark.',
      error: err.message,
    });
  }
});

// PUT /api/bookmarks/:id - Update bookmark if owned by logged-in user
router.put('/:id', async (req, res) => {
  try {
    const bookmark = await Bookmark.findById(req.params.id);

    if (!bookmark) {
      return res.status(404).json({
        message: 'No bookmark found with this id.',
      });
    }

    // SECURITY:
    // Confirm bookmark belongs to logged-in user before updating.
    if (bookmark.user.toString() !== req.user._id) {
      return res.status(403).json({
        message: 'User is not authorized to update this bookmark.',
      });
    }

    const updatedBookmark = await Bookmark.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedBookmark);
  } catch (err) {
    res.status(500).json({
      message: 'Failed to update bookmark.',
      error: err.message,
    });
  }
});

// DELETE /api/bookmarks/:id - Delete bookmark if owned by logged-in user
router.delete('/:id', async (req, res) => {
  try {
    const bookmark = await Bookmark.findById(req.params.id);

    if (!bookmark) {
      return res.status(404).json({
        message: 'No bookmark found with this id.',
      });
    }

    // SECURITY:
    // Confirm bookmark belongs to logged-in user before deleting.
    if (bookmark.user.toString() !== req.user._id) {
      return res.status(403).json({
        message: 'User is not authorized to delete this bookmark.',
      });
    }

    await Bookmark.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Bookmark deleted!',
    });
  } catch (err) {
    res.status(500).json({
      message: 'Failed to delete bookmark.',
      error: err.message,
    });
  }
});

module.exports = router;