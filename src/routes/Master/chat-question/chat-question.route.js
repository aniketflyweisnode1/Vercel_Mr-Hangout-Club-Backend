const express = require('express');
const router = express.Router();
const {
  createChatQuestion,
  getAllChatQuestions,
  getChatQuestionById,
  updateChatQuestion,
  deleteChatQuestion,
  softDeleteChatQuestion
} = require('../../../controllers/Chat_Question.Controller');

const {
  validateCreateChatQuestion,
  validateUpdateChatQuestion,
  handleValidationErrors
} = require('../../../middleware/chatQuestionValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create chat question (with auth) 2025-01-27
router.post(
  '/create',
  auth,
  validateCreateChatQuestion,
  handleValidationErrors,
  createChatQuestion
);

// Get all chat questions (with auth) 2025-01-27
router.get(
  '/all',
  auth,
  getAllChatQuestions
);

// Get chat question by ID (with auth) 2025-01-27
router.get(
  '/:id',
  auth,
  getChatQuestionById
);

// Update chat question (with auth) 2025-01-27
router.put(
  '/update',
  auth,
  validateUpdateChatQuestion,
  handleValidationErrors,
  updateChatQuestion
);

// Delete chat question (with auth) 2025-01-27
router.delete(
  '/:id',
  auth,
  deleteChatQuestion
);

// Soft delete chat question (with auth) 2025-01-27
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteChatQuestion
);

module.exports = router;
