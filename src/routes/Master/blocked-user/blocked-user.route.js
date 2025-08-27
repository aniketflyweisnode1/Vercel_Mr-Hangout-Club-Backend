const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { 
  createBlockedUserValidation, 
  updateBlockedUserValidation,
  blockUnblockUserValidation 
} = require('../../../middleware/blockedUserValidation');
const {
  createBlockedUser,
  updateBlockedUser,
  blockUnblockUser,
  getBlockedUserById,
  getAllBlockedUsers
} = require('../../../controllers/Blocked_user.Controller');

// Create new blocked user (with auth and validation)
router.post('/create', auth, createBlockedUserValidation, createBlockedUser);

// Update blocked user (with auth and validation)
router.put('/update', auth, updateBlockedUserValidation, updateBlockedUser);

// Block/Unblock user (with auth and validation)
router.post('/block-unblock', auth, blockUnblockUserValidation, blockUnblockUser);

// Get blocked user by ID (with auth) - only blocked users
router.get('/get/:id',  getBlockedUserById);

// Get all blocked users (with auth) - only blocked users
router.get('/get-all',  getAllBlockedUsers);

module.exports = router;
