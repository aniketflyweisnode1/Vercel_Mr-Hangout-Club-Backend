const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  validateCreateEmoji,
  validateUpdateEmoji,
  validateId
} = require('../../../middleware/emozisValidation');
const {
  createEmoji,
  getAllEmojis,
  getEmojiById,
  updateEmoji
} = require('../../../controllers/Emozis.Controller');

// Create emoji (with auth)
router.post('/create', auth, validateCreateEmoji, createEmoji);

// Get all emojis (with auth)
router.get('/all', auth, getAllEmojis);

// Get emoji by ID (with auth)
router.get('/:id', auth, validateId, getEmojiById);

// Update emoji (with auth)
router.put('/update', auth, validateUpdateEmoji, updateEmoji);

module.exports = router;
