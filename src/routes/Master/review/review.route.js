const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { 
  createReviewValidation, 
  updateReviewValidation,
  handleValidationErrors 
} = require('../../../middleware/reviewValidation');
const {
  createReview,
  updateReview,
  getReviewById,
  getAllReviews
} = require('../../../controllers/Review.Controller');

// Create new review (with auth and validation)
router.post('/create', auth, createReviewValidation, handleValidationErrors, createReview);

// Update review (with auth and validation)
router.put('/update', auth, updateReviewValidation, handleValidationErrors, updateReview);

// Get review by ID (with auth)
router.get('/get/:id', auth, getReviewById);

// Get all reviews
router.get('/get-all', getAllReviews);

module.exports = router;
