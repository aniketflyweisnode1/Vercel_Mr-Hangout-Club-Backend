const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createPaymentMethod,
  getAllPaymentMethods,
  getPaymentMethodById,
  updatePaymentMethod,
  deletePaymentMethod,
  softDeletePaymentMethod
} = require('../../../controllers/Payment_Method.Controller');
const {
  validateCreatePaymentMethod,
  validateUpdatePaymentMethod,
  handleValidationErrors
} = require('../../../middleware/paymentMethodValidation');

// Create payment method (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreatePaymentMethod, handleValidationErrors, createPaymentMethod);

// Get all payment methods (with auth) 2025-08-13
router.get('/all', auth, getAllPaymentMethods);

// Get payment method by ID (with auth) 2025-08-13
router.get('/:id', auth, getPaymentMethodById);

// Update payment method (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdatePaymentMethod, handleValidationErrors, updatePaymentMethod);

// Delete payment method (with auth) 2025-08-13
router.delete('/:id', auth, deletePaymentMethod);

// Soft delete payment method (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeletePaymentMethod);

module.exports = router;
