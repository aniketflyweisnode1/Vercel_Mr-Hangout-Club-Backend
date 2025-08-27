const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { 
  createReviewTypeValidation, 
  updateReviewTypeValidation,
  handleValidationErrors 
} = require('../../../middleware/reviewTypeValidation');
const {
  createReviewType,
  updateReviewType,
  getReviewTypeById,
  getAllReviewTypes,
  getReviewTypesByAstrologerId,
  getReviewTypesByAuth
} = require('../../../controllers/Review_type.Controller');

// Create new review type (with auth and validation)
router.post('/create', auth, createReviewTypeValidation, handleValidationErrors, createReviewType);

// Update review type (with auth and validation)
router.put('/update', auth, updateReviewTypeValidation, handleValidationErrors, updateReviewType);

// Get review type by ID (with auth)
router.get('/get/:id', auth, getReviewTypeById);

// Get all review types
router.get('/get-all', getAllReviewTypes);

// Get review types by Astrologer ID (with auth)
router.get('/get-by-astrologer/:astrologerId', auth, getReviewTypesByAstrologerId);

// Get review types by authenticated user (with auth)
router.get('/get-by-auth', auth, getReviewTypesByAuth);

module.exports = router;
