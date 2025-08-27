const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { 
  createGiftTypeValidation, 
  updateGiftTypeValidation,
  handleValidationErrors 
} = require('../../../middleware/giftTypeValidation');
const {
  createGiftType,
  updateGiftType,
  getGiftTypeById,
  getAllGiftTypes,
  getGiftTypesByAstrologerId,
  getGiftTypesByAuth
} = require('../../../controllers/Gift_type.Controller');

// Create new gift type (with auth and validation)
router.post('/create', auth, createGiftTypeValidation, handleValidationErrors, createGiftType);

// Update gift type (with auth and validation)
router.put('/update', auth, updateGiftTypeValidation, handleValidationErrors, updateGiftType);

// Get gift type by ID (with auth)
router.get('/get/:id', auth, getGiftTypeById);

// Get all gift types
router.get('/get-all', getAllGiftTypes);

// Get gift types by Astrologer ID (with auth)
router.get('/get-by-astrologer/:astrologerId', auth, getGiftTypesByAstrologerId);

// Get gift types by authenticated user (with auth)
router.get('/get-by-auth', auth, getGiftTypesByAuth);

module.exports = router;
