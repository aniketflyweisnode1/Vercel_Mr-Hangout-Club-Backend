const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { 
  createGiftSendUserValidation, 
  updateGiftSendUserValidation,
  handleValidationErrors 
} = require('../../../middleware/giftSendUserValidation');
const {
  createGiftSendUser,
  updateGiftSendUser,
  getGiftSendUserById,
  getAllGiftSendUsers
} = require('../../../controllers/Gift_Send_user.Controller');

// Create new gift send user (with auth and validation)
router.post('/create', auth, createGiftSendUserValidation, handleValidationErrors, createGiftSendUser);

// Update gift send user (with auth and validation)
router.put('/update', auth, updateGiftSendUserValidation, handleValidationErrors, updateGiftSendUser);

// Get gift send user by ID (with auth)
router.get('/get/:id', auth, getGiftSendUserById);

// Get all gift send users
router.get('/get-all', getAllGiftSendUsers);

module.exports = router;
