const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { createFeedBackValidation, updateFeedBackValidation } = require('../../../middleware/feedBackValidation');
const {
  createFeedBack,
  updateFeedBack,
  getFeedBackById,
  getAllFeedBack
} = require('../../../controllers/FeedBack.Controller');

// Create new feedback (with auth and validation)
router.post('/create', auth, createFeedBackValidation, createFeedBack);

// Update feedback (with auth and validation)
router.put('/update', auth, updateFeedBackValidation, updateFeedBack);

// Get feedback by ID (with auth)
router.get('/get/:id', auth, getFeedBackById);

// Get all feedback (with auth)
router.get('/get-all', auth, getAllFeedBack);

module.exports = router;
