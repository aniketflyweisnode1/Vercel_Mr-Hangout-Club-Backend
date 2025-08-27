const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createBackgroundColor,
  getAllBackgroundColors,
  getBackgroundColorById,
  updateBackgroundColor,
  getBackgroundColorsByAstrologerId,
  getBackgroundColorsByAuth
} = require('../../../controllers/Background_color.Controller');
const {
  validateCreateBackgroundColor,
  validateUpdateBackgroundColor,
  handleValidationErrors
} = require('../../../middleware/backgroundColorValidation');

// Create background color (with auth and validation)
router.post('/create', auth, validateCreateBackgroundColor, handleValidationErrors, createBackgroundColor);

// Get all background colors (with auth)
router.get('/all', auth, getAllBackgroundColors);

// Get background colors by astrologer ID (with auth)
router.get('/astrologer/:astrologer_id', auth, getBackgroundColorsByAstrologerId);

// Get background colors by authenticated user (with auth)
router.get('/auth/user', auth, getBackgroundColorsByAuth);

// Get background color by ID (with auth)
router.get('/:id', auth, getBackgroundColorById);

// Update background color (with auth and validation)
router.put('/update', auth, validateUpdateBackgroundColor, handleValidationErrors, updateBackgroundColor);

module.exports = router;
