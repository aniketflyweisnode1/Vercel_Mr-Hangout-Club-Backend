const express = require('express');
const router = express.Router();
const {
  createAstologerBookPlan,
  getAllAstologerBookPlans,
  getAstologerBookPlanById,
  updateAstologerBookPlan,
  deleteAstologerBookPlan,
  softDeleteAstologerBookPlan
} = require('../../../controllers/Astologer_book_Plan.Controller.js');
const {
  validateCreateAstologerBookPlan,
  validateUpdateAstologerBookPlan,
  handleValidationErrors
} = require('../../../middleware/astologerBookPlanValidation');
const { auth } = require('../../../middleware/authMiddleware');

// Create a new astrologer book plan (requires auth) 2025-01-27
router.post('/create', auth, validateCreateAstologerBookPlan, handleValidationErrors, createAstologerBookPlan);

// Get all astrologer book plans with pagination and search (requires auth) 2025-01-27
router.get('/getall', auth, getAllAstologerBookPlans);

// Get astrologer book plan by ID (requires auth) 2025-01-27
router.get('/getbyid/:id', auth, getAstologerBookPlanById);

// Update astrologer book plan (requires auth) 2025-01-27
router.put('/update', auth, validateUpdateAstologerBookPlan, handleValidationErrors, updateAstologerBookPlan);

// Delete astrologer book plan (hard delete) (requires auth) 2025-01-27
router.delete('/delete/:id', auth, deleteAstologerBookPlan);

// Soft delete astrologer book plan (deactivate) (requires auth) 2025-01-27
router.patch('/:id/deactivate', auth, softDeleteAstologerBookPlan);

module.exports = router;
