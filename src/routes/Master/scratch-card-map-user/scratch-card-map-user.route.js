const express = require('express');
const router = express.Router();
const {
  createScratchCardMapUser,
  getAllScratchCardMapUsers,
  getScratchCardMapUserById,
  updateScratchCardMapUser,
  deleteScratchCardMapUser,
  softDeleteScratchCardMapUser
} = require('../../../controllers/Scratch_Card_Map_User.Controller.js');
const {
  validateCreateScratchCardMapUser,
  validateUpdateScratchCardMapUser,
  handleValidationErrors
} = require('../../../middleware/scratchCardMapUserValidation');
const { auth } = require('../../../middleware/authMiddleware');

// Create a new scratch card map user (requires auth) 2025-01-27
router.post('/create', auth, validateCreateScratchCardMapUser, handleValidationErrors, createScratchCardMapUser);

// Get all scratch card map users with pagination and search (requires auth) 2025-01-27
router.get('/getall', auth, getAllScratchCardMapUsers);

// Get scratch card map user by ID (requires auth) 2025-01-27
router.get('/getbyid/:id', auth, getScratchCardMapUserById);

// Update scratch card map user (requires auth) 2025-01-27
router.put('/update', auth, validateUpdateScratchCardMapUser, handleValidationErrors, updateScratchCardMapUser);

// Delete scratch card map user (hard delete) (requires auth) 2025-01-27
router.delete('/delete/:id', auth, deleteScratchCardMapUser);

// Soft delete scratch card map user (deactivate) (requires auth) 2025-01-27
router.patch('/:id/deactivate', auth, softDeleteScratchCardMapUser);

module.exports = router;
