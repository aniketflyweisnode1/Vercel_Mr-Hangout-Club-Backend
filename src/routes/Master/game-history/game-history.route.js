const express = require('express');
const router = express.Router();
const {
  createGameHistory,
  getAllGameHistory,
  getGameHistoryById,
  updateGameHistory,
  deleteGameHistory,
  softDeleteGameHistory
} = require('../../../controllers/GameHistory.Controller');

const {
  validateCreateGameHistory,
  validateUpdateGameHistory,
  handleValidationErrors
} = require('../../../middleware/gameHistoryValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create game history (with auth)
router.post(
  '/create',
  auth,
  validateCreateGameHistory,
  handleValidationErrors,
  createGameHistory
);

// Get all game history (with auth)
router.get(
  '/all',
  auth,
  getAllGameHistory
);

// Get game history by ID (with auth)
router.get(
  '/:id',
  auth,
  getGameHistoryById
);

// Update game history (with auth)
router.put(
  '/update',
  auth,
  validateUpdateGameHistory,
  handleValidationErrors,
  updateGameHistory
);

// Delete game history (with auth)
router.delete(
  '/:id',
  auth,
  deleteGameHistory
);

// Soft delete game history (deactivate) (with auth)
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteGameHistory
);

module.exports = router;
