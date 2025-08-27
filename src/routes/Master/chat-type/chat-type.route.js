const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createChatType,
  getAllChatTypes,
  getChatTypeById,
  updateChatType,
  deleteChatType,
  softDeleteChatType
} = require('../../../controllers/Chat_Type.Controller');
const {
  validateCreateChatType,
  validateUpdateChatType,
  handleValidationErrors
} = require('../../../middleware/chatTypeValidation');

// Create chat type (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateChatType, handleValidationErrors, createChatType);

// Get all chat types (with auth) 2025-08-13
router.get('/all', auth, getAllChatTypes);

// Get chat type by ID (with auth) 2025-08-13
router.get('/:id', auth, getChatTypeById);

// Update chat type (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateChatType, handleValidationErrors, updateChatType);

// Delete chat type (with auth) 2025-08-13
router.delete('/:id', auth, deleteChatType);

// Soft delete chat type (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteChatType);

module.exports = router;
