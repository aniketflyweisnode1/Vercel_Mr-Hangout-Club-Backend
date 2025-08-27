const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  validateCreateUserKYC,
  validateUpdateUserKYC,
  validateId
} = require('../../../middleware/userKYCValidation');
const {
  createUserKYC,
  getAllUserKYCs,
  getUserKYCById,
  updateUserKYC
} = require('../../../controllers/User_KYC.Controller');

// Create user KYC (with auth)
router.post('/create', auth, validateCreateUserKYC, createUserKYC);

// Get all user KYCs (with auth)
router.get('/all', auth, getAllUserKYCs);

// Get user KYC by ID (with auth)
router.get('/:id', auth, validateId, getUserKYCById);

// Update user KYC (with auth)
router.put('/update', auth, validateUpdateUserKYC, updateUserKYC);

module.exports = router;
