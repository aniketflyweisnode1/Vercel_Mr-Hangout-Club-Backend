const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createTransaction,
  getAllTransactions,
  getTransactionById,
  updateTransactionStatus,
  updateTransaction,
  deleteTransaction,
  softDeleteTransaction
} = require('../../../controllers/Transaction.Controller');
const {
  validateCreateTransaction,
  validateUpdateTransaction,
  handleValidationErrors
} = require('../../../middleware/transactionValidation');

// Create transaction (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateTransaction, handleValidationErrors, createTransaction);

// Get all transactions (with auth) 2025-08-13
router.get('/all', auth, getAllTransactions);

// Get transaction by ID (with auth) 2025-08-13
router.get('/:id', auth, getTransactionById);

// Update transaction status (with auth) 2025-08-13
router.patch('/status', auth, updateTransactionStatus);

// Update transaction (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateTransaction, handleValidationErrors, updateTransaction);

// Delete transaction (with auth) 2025-08-13
router.delete('/:id', auth, deleteTransaction);

// Soft delete transaction (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteTransaction);

module.exports = router;
