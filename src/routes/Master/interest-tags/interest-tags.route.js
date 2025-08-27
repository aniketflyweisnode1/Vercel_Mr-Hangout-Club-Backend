const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { createInterestTagsValidation, updateInterestTagsValidation } = require('../../../middleware/interestTagsValidation');
const {
  createInterestTag,
  updateInterestTag,
  getInterestTagById,
  getAllInterestTags
} = require('../../../controllers/Interest_Tags.Controller');

// Create new interest tag (with auth and validation)
router.post('/create', auth, createInterestTagsValidation, createInterestTag);

// Update interest tag (with auth and validation)
router.put('/update', auth, updateInterestTagsValidation, updateInterestTag);

// Get interest tag by ID (with auth)
router.get('/get/:id',  getInterestTagById);

// Get all interest tags (with auth)
router.get('/get-all',  getAllInterestTags);

module.exports = router;
