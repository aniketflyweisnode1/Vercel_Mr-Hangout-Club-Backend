const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createAvatar,
  getAllAvatars,
  getAvatarById,
  updateAvatar,
  deleteAvatar,
  softDeleteAvatar
} = require('../../../controllers/Avatars.Controller');
const {
  validateCreateAvatar,
  validateUpdateAvatar,
  handleValidationErrors
} = require('../../../middleware/avatarsValidation');

// Create avatar (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateAvatar, handleValidationErrors, createAvatar);

// Get all avatars (with auth) 2025-08-13
router.get('/all', auth, getAllAvatars);

// Get avatar by ID (with auth) 2025-08-13
router.get('/:id', auth, getAvatarById);

// Update avatar (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateAvatar, handleValidationErrors, updateAvatar);

// Delete avatar (with auth) 2025-08-13
router.delete('/:id', auth, deleteAvatar);

// Soft delete avatar (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteAvatar);

module.exports = router;
