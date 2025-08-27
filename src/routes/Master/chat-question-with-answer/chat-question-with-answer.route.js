const express = require('express');
const router = express.Router();
const {
  createChatQuestionWithAnswer,
  getAllChatQuestionsWithAnswers,
  getChatQuestionWithAnswerById,
  updateChatQuestionWithAnswer,
  deleteChatQuestionWithAnswer,
  softDeleteChatQuestionWithAnswer
} = require('../../../controllers/Chat_Question_with_Answer.Controller');

const {
  validateCreateChatQuestionWithAnswer,
  validateUpdateChatQuestionWithAnswer,
  handleValidationErrors
} = require('../../../middleware/chatQuestionWithAnswerValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create chat question with answer (with auth) 2025-01-27
router.post(
  '/create',
  auth,
  validateCreateChatQuestionWithAnswer,
  handleValidationErrors,
  createChatQuestionWithAnswer
);

// Get all chat questions with answers (with auth) 2025-01-27
router.get(
  '/all',
  auth,
  getAllChatQuestionsWithAnswers
);

// Get chat question with answer by ID (with auth) 2025-01-27
router.get(
  '/:id',
  auth,
  getChatQuestionWithAnswerById
);

// Update chat question with answer (with auth) 2025-01-27
router.put(
  '/update',
  auth,
  validateUpdateChatQuestionWithAnswer,
  handleValidationErrors,
  updateChatQuestionWithAnswer
);

// Delete chat question with answer (with auth) 2025-01-27
router.delete(
  '/:id',
  auth,
  deleteChatQuestionWithAnswer
);

// Soft delete chat question with answer (with auth) 2025-01-27
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteChatQuestionWithAnswer
);

module.exports = router;
