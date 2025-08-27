const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createPaymentMethodDetails,
  getAllPaymentMethodDetails,
  getPaymentMethodDetailsById,
  updatePaymentMethodDetails,
  deletePaymentMethodDetails,
  softDeletePaymentMethodDetails
} = require('../../../controllers/Payment_Method_details.Controller');
const {
  validateCreatePaymentMethodDetails,
  validateUpdatePaymentMethodDetails,
  handleValidationErrors
} = require('../../../middleware/paymentMethodDetailsValidation');

// Create payment method details (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreatePaymentMethodDetails, handleValidationErrors, createPaymentMethodDetails);

// Get all payment method details (with auth) 2025-08-13
router.get('/all', auth, getAllPaymentMethodDetails);

// Get payment method details by ID (with auth) 2025-08-13
router.get('/:id', auth, getPaymentMethodDetailsById);

// Update payment method details (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdatePaymentMethodDetails, handleValidationErrors, updatePaymentMethodDetails);

// Delete payment method details (with auth) 2025-08-13
router.delete('/:id', auth, deletePaymentMethodDetails);

// Soft delete payment method details (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeletePaymentMethodDetails);

module.exports = router;
