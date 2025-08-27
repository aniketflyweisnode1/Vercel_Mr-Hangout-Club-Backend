const express = require('express');
const router = express.Router();
const {
  createOtpType,
  getAllOtpTypes,
  getOtpTypeById,
  updateOtpType,
  deleteOtpType,
  softDeleteOtpType
} = require('../../../controllers/OtpType.Controller.js');
const { auth } = require('../../../middleware/authMiddleware');
const {
  validateCreateOtpType,
  validateUpdateOtpType,
  handleValidationErrors
} = require('../../../middleware/otpTypeValidation');

// Create a new OTP type 2025-08-11
router.post('/create', auth, validateCreateOtpType, handleValidationErrors, createOtpType);

// Get all OTP types with pagination and search 2025-08-11
router.get('/getall',  getAllOtpTypes);

// Get OTP type by ID 2025-08-11
router.get('/:id',  getOtpTypeById);

// Update OTP type (ID in body) 2025-08-11
router.put('/update', auth, validateUpdateOtpType, handleValidationErrors, updateOtpType);

// Delete OTP type (hard delete) 2025-08-11
router.delete('/:id', auth, deleteOtpType);

// Soft delete OTP type (deactivate) 2025-08-11
router.patch('/:id/deactivate', auth, softDeleteOtpType);

module.exports = router;
