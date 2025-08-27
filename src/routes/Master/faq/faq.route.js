const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  validateCreateFAQ,
  validateUpdateFAQ,
  validateId
} = require('../../../middleware/faqValidation');
const {
  createFAQ,
  getAllFAQs,
  getFAQById,
  updateFAQ
} = require('../../../controllers/FAQ.Controller');

// Create FAQ (with auth)
router.post('/create', auth, validateCreateFAQ, createFAQ);

// Get all FAQs (with auth)
router.get('/all', auth, getAllFAQs);

// Get FAQ by ID (with auth)
router.get('/:id', auth, validateId, getFAQById);

// Update FAQ (with auth)
router.put('/update', auth, validateUpdateFAQ, updateFAQ);

module.exports = router;
