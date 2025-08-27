const express = require('express');
const router = express.Router();
const levelController = require('../../../controllers/Level.Controller');
const levelValidation = require('../../../middleware/levelValidation');
const { auth } = require('../../../middleware/authMiddleware');

const {
  validateCreateLevel,
  validateUpdateLevel,
  handleValidationErrors
} = levelValidation;

const {
  createLevel,
  getAllLevels,
  getLevelById,
  updateLevel,
  deleteLevel,
  softDeleteLevel
} = levelController;

// Create a new level 2025-08-11
router.post('/create', auth, validateCreateLevel, handleValidationErrors, createLevel);

// Get all levels 2025-08-11
router.get('/getall', getAllLevels);

// Get level by ID 2025-08-11
router.get('/getbyid/:id', getLevelById);

// Update level 2025-08-11
router.put('/update', auth, validateUpdateLevel, handleValidationErrors, updateLevel);

// Delete level 2025-08-11
router.delete('/delete/:id', auth, deleteLevel);

// Soft delete level (deactivate) 2025-08-11
router.patch('/:id/deactivate', auth, softDeleteLevel);

module.exports = router;
