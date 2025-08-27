const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createAmountType,
  getAllAmountTypes,
  getAmountTypeById,
  updateAmountType,
  deleteAmountType,
  softDeleteAmountType
} = require('../../../controllers/AmountType.Controller');
const {
  validateCreateAmountType,
  validateUpdateAmountType,
  handleValidationErrors
} = require('../../../middleware/amountTypeValidation');

// Create amount type (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateAmountType, handleValidationErrors, createAmountType);

// Get all amount types (with auth) 2025-08-13
router.get('/all', auth, getAllAmountTypes);

// Get amount type by ID (with auth) 2025-08-13
router.get('/:id', auth, getAmountTypeById);

// Update amount type (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateAmountType, handleValidationErrors, updateAmountType);

  // Delete amount type (with auth) 2025-08-13
router.delete('/:id', auth, deleteAmountType);

// Soft delete amount type (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteAmountType);

module.exports = router;
