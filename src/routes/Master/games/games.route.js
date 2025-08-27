const express = require('express');
const router = express.Router();
const {
  createGame,
  getAllGames,
  getGameById,
  updateGame,
  deleteGame,
  softDeleteGame
} = require('../../../controllers/Games.Controller.js');
const {
  validateCreateGame,
  validateUpdateGame,
  handleValidationErrors
} = require('../../../middleware/gamesValidation');
const { auth } = require('../../../middleware/authMiddleware');

// Create a new game (requires auth) 2025-01-27
router.post('/create', auth, validateCreateGame, handleValidationErrors, createGame);

// Get all games with pagination and search (requires auth) 2025-01-27
router.get('/getall', auth, getAllGames);

// Get game by ID (requires auth) 2025-01-27
router.get('/getbyid/:id', auth, getGameById);

// Update game (requires auth) 2025-01-27
router.put('/update', auth, validateUpdateGame, handleValidationErrors, updateGame);

// Delete game (hard delete) (requires auth) 2025-01-27
router.delete('/delete/:id', auth, deleteGame);

// Soft delete game (deactivate) (requires auth) 2025-01-27
router.patch('/:id/deactivate', auth, softDeleteGame);

module.exports = router;
