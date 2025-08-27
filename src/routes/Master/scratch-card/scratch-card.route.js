const express = require('express');
const router = express.Router();
const {
  createScratchCard,
  getAllScratchCards,
  getScratchCardById,
  updateScratchCard,
  deleteScratchCard,
  softDeleteScratchCard
} = require('../../../controllers/Scratch_Card.Controller.js');
const {
  validateCreateScratchCard,
  validateUpdateScratchCard,
  handleValidationErrors
} = require('../../../middleware/scratchCardValidation');
const { auth } = require('../../../middleware/authMiddleware');

// Create a new scratch card (requires auth) 2025-01-27
router.post('/create', auth, validateCreateScratchCard, handleValidationErrors, createScratchCard);

// Get all scratch cards with pagination and search (requires auth) 2025-01-27
router.get('/getall', auth, getAllScratchCards);

// Get scratch card by ID (requires auth) 2025-01-27
router.get('/getbyid/:id', auth, getScratchCardById);

// Update scratch card (requires auth) 2025-01-27
router.put('/update', auth, validateUpdateScratchCard, handleValidationErrors, updateScratchCard);

// Delete scratch card (hard delete) (requires auth) 2025-01-27
router.delete('/delete/:id', auth, deleteScratchCard);

// Soft delete scratch card (deactivate) (requires auth) 2025-01-27
router.patch('/:id/deactivate', auth, softDeleteScratchCard);

module.exports = router;
