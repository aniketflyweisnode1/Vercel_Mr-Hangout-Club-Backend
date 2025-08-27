const express = require('express');
const router = express.Router();
const {
  createChatQuestionWithAnswerMapUser,
  getAllChatQuestionsWithAnswerMapUsers,
  getChatQuestionWithAnswerMapUserById,
  updateChatQuestionWithAnswerMapUser,
  deleteChatQuestionWithAnswerMapUser,
  softDeleteChatQuestionWithAnswerMapUser
} = require('../../../controllers/Chat_Question_with_Answer_Map_user.Controller');

const {
  validateCreateChatQuestionWithAnswerMapUser,
  validateUpdateChatQuestionWithAnswerMapUser,
  handleValidationErrors
} = require('../../../middleware/chatQuestionWithAnswerMapUserValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create chat question with answer map user (with auth) 2025-01-27
router.post(
  '/create',
  auth,
  validateCreateChatQuestionWithAnswerMapUser,
  handleValidationErrors,
  createChatQuestionWithAnswerMapUser
);

// Get all chat questions with answer map users (with auth) 2025-01-27
router.get(
  '/all',
  auth,
  getAllChatQuestionsWithAnswerMapUsers
);

// Get chat question with answer map user by ID (with auth) 2025-01-27
router.get(
  '/:id',
  auth,
  getChatQuestionWithAnswerMapUserById
);

// Update chat question with answer map user (with auth) 2025-01-27
router.put(
  '/update',
  auth,
  validateUpdateChatQuestionWithAnswerMapUser,
  handleValidationErrors,
  updateChatQuestionWithAnswerMapUser
);

// Delete chat question with answer map user (with auth) 2025-01-27
router.delete(
  '/:id',
  auth,
  deleteChatQuestionWithAnswerMapUser
);

// Soft delete chat question with answer map user (with auth) 2025-01-27
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteChatQuestionWithAnswerMapUser
);

module.exports = router;
