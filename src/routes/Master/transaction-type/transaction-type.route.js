const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createTransactionType,
  getAllTransactionTypes,
  getTransactionTypeById,
  updateTransactionType,
  deleteTransactionType,
  softDeleteTransactionType
} = require('../../../controllers/Transaction_Type.Controller');
const {
  validateCreateTransactionType,
  validateUpdateTransactionType,
  handleValidationErrors
} = require('../../../middleware/transactionTypeValidation');

// Create transaction type (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateTransactionType, handleValidationErrors, createTransactionType);

// Get all transaction types (with auth) 2025-08-13
router.get('/all', auth, getAllTransactionTypes);

  // Get transaction type by ID (with auth) 2025-08-13
router.get('/:id', auth, getTransactionTypeById);

// Update transaction type (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateTransactionType, handleValidationErrors, updateTransactionType);

// Delete transaction type (with auth) 2025-08-13
router.delete('/:id', auth, deleteTransactionType);

// Soft delete transaction type (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteTransactionType);

module.exports = router;
