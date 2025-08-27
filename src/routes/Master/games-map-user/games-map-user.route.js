const express = require('express');
const router = express.Router();
const {
  createGamesMapUser,
  getAllGamesMapUsers,
  getGamesMapUserById,
  updateGamesMapUser,
  deleteGamesMapUser,
  softDeleteGamesMapUser
} = require('../../../controllers/Games_Map_User.Controller.js');
const {
  validateCreateGamesMapUser,
  validateUpdateGamesMapUser,
  handleValidationErrors
} = require('../../../middleware/gamesMapUserValidation');
const { auth } = require('../../../middleware/authMiddleware');

// Create a new games map user (requires auth) 2025-01-27
router.post('/create', auth, validateCreateGamesMapUser, handleValidationErrors, createGamesMapUser);

// Get all games map users with pagination and search (requires auth) 2025-01-27
router.get('/getall', auth, getAllGamesMapUsers);

// Get games map user by ID (requires auth) 2025-01-27
router.get('/getbyid/:id', auth, getGamesMapUserById);

// Update games map user (requires auth) 2025-01-27
router.put('/update', auth, validateUpdateGamesMapUser, handleValidationErrors, updateGamesMapUser);

// Delete games map user (hard delete) (requires auth) 2025-01-27
router.delete('/delete/:id', auth, deleteGamesMapUser);

// Soft delete games map user (deactivate) (requires auth) 2025-01-27
router.patch('/:id/deactivate', auth, softDeleteGamesMapUser);

module.exports = router;
