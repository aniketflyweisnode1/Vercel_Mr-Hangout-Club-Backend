const express = require('express');
const router = express.Router();
const {
  createState,
  getAllStates,
  getStateById,
  updateState,
  deleteState,
  softDeleteState
} = require('../../../controllers/State.Controller.js');
const {
  validateCreateState,
  validateUpdateState,
  handleValidationErrors
} = require('../../../middleware/stateValidation');
const { auth } = require('../../../middleware/authMiddleware');

// Create a new state (requires auth) 2025-08-11
router.post('/create', auth, validateCreateState, handleValidationErrors, createState);

// Get all states with pagination and search (requires auth) 2025-08-11
router.get('/getall', getAllStates);

// Get state by ID (requires auth) 2025-08-11
router.get('/getbyid/:id', getStateById);

// Update state (requires auth) 2025-08-11
router.put('/update', auth, validateUpdateState, handleValidationErrors, updateState);

// Delete state (hard delete) (requires auth) 2025-08-11
router.delete('/delete/:id', auth, deleteState);

// Soft delete state (deactivate) (requires auth) 2025-08-11
router.patch('/:id/deactivate', auth, softDeleteState);

module.exports = router;
