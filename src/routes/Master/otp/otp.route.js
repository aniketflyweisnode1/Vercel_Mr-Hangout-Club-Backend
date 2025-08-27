const express = require('express');
const router = express.Router();
const {
  createOtp,
  getAllOtps,
  getOtpById,
  updateOtp,
  deleteOtp,
  softDeleteOtp
} = require('../../../controllers/Otp.Controller.js');
const { auth } = require('../../../middleware/authMiddleware');
const {
  validateCreateOtp,
  validateUpdateOtp,
  handleValidationErrors
} = require('../../../middleware/otpValidation');

// Create a new OTP 2025-08-11
router.post('/',  validateCreateOtp, handleValidationErrors, createOtp);

// Get all OTPs with pagination and search 2025-08-11
router.get('/', auth, getAllOtps);

// Get OTP by ID 2025-08-11
router.get('/:id', auth, getOtpById);

// Update OTP (ID in body) 2025-08-11
router.put('/', auth, validateUpdateOtp, handleValidationErrors, updateOtp);

// Delete OTP (hard delete) 2025-08-11
router.delete('/:id', auth, deleteOtp);

// Soft delete OTP (deactivate) 2025-08-11
router.patch('/:id/deactivate', auth, softDeleteOtp);

module.exports = router;
