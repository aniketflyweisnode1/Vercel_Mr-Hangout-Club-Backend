const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createBackgroundColorMapAvatar,
  getAllBackgroundColorMapAvatars,
  getBackgroundColorMapAvatarById,
  updateBackgroundColorMapAvatar
} = require('../../../controllers/Background_color_Map_Avatar.Controller');
const {
  validateCreateBackgroundColorMapAvatar,
  validateUpdateBackgroundColorMapAvatar,
  handleValidationErrors
} = require('../../../middleware/backgroundColorMapAvatarValidation');

// Create background color map avatar (with auth and validation)
router.post('/create', auth, validateCreateBackgroundColorMapAvatar, handleValidationErrors, createBackgroundColorMapAvatar);

// Get all background color map avatars (with auth)
router.get('/all', auth, getAllBackgroundColorMapAvatars);

// Get background color map avatar by ID (with auth)
router.get('/:id', auth, getBackgroundColorMapAvatarById);

// Update background color map avatar (with auth and validation)
router.put('/update', auth, validateUpdateBackgroundColorMapAvatar, handleValidationErrors, updateBackgroundColorMapAvatar);

module.exports = router;
