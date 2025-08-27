const express = require('express');
const router = express.Router();
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserMood,
  deleteUser,
  softDeleteUser,
  logout,
  deleteAccountRequest,
  deleteAccountRequestVerify,
  getDeleteAccountRequests,
  approveDeleteAccountRequest,
  rejectDeleteAccountRequest
} = require('../../controllers/User.Controller.js');
const {
  loginWithOtp,
  verifyOtp,
  resendOtp
} = require('../../controllers/Auth.Controller.js');
const {
  validateCreateUser,
  validateUpdateUser, 
  handleValidationErrors
} = require('../../middleware/userValidation');
const {
  validateLoginOtp,
  validateOtpVerification,
  validateResendOtp
} = require('../../middleware/authValidation');
const { auth } = require('../../middleware/authMiddleware');

// Create a new user 2025-08-11 
router.post('/create', validateCreateUser, handleValidationErrors, createUser);

// Get all users with pagination and search 2025-08-11
router.get('/getall', auth, getAllUsers);

// Get user by ID 2025-08-12
router.get('/getbyid/:id', auth, getUserById);

// Update user 2025-08-11
router.put('/update', auth, validateUpdateUser, handleValidationErrors, updateUser);

// Update user mood 2025-08-12
router.put('/update_moods', auth, updateUserMood);

// Delete user (hard delete) 2025-08-11
router.delete('/delete/:id', auth, deleteUser);

// Soft delete user (deactivate) 2025-08-11
router.patch('/:id/deactivate', auth, softDeleteUser);

// Authentication routes 2025-08-11
// Login with OTP generation
router.post('/login', validateLoginOtp, handleValidationErrors, loginWithOtp);
// Verify OTP and get JWT token 2025-08-11
router.post('/otp_verify', validateOtpVerification, handleValidationErrors, verifyOtp);

// Resend OTP 2025-08-11  
router.post('/resend_otp', validateResendOtp, handleValidationErrors, resendOtp);

// Logout user 2025-08-19 
router.post('/logout', auth, logout);

// Account deletion request routes 2025-08-19
router.post('/delete-account-request', auth, deleteAccountRequest);
router.post('/delete-account-request-verify', auth, validateOtpVerification, handleValidationErrors, deleteAccountRequestVerify);

// Admin routes for managing delete account requests 2025-08-19 
router.get('/delete-account-requests', auth, getDeleteAccountRequests);
router.put('/approve-delete-request/:user_id', auth, approveDeleteAccountRequest);
router.put('/reject-delete-request/:user_id', auth, rejectDeleteAccountRequest);

module.exports = router;
