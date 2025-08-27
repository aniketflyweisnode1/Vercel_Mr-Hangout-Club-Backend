const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { 
  createGiftValidation, 
  updateGiftValidation,
  handleValidationErrors 
} = require('../../../middleware/giftValidation');
const {
  createGift,
  updateGift,
  getGiftById,
  getAllGifts
} = require('../../../controllers/Gift.Controller');

// Create new gift (with auth and validation)
router.post('/create', auth, createGiftValidation, handleValidationErrors, createGift);

// Update gift (with auth and validation)
router.put('/update', auth, updateGiftValidation, handleValidationErrors, updateGift);

// Get gift by ID (with auth)
router.get('/get/:id', auth, getGiftById);

// Get all gifts
router.get('/get-all', getAllGifts);

module.exports = router;
