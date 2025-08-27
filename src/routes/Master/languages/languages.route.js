const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { createLanguagesValidation, updateLanguagesValidation } = require('../../../middleware/languagesValidation');
const {
  createLanguage,
  updateLanguage,
  getLanguageById,
  getAllLanguages
} = require('../../../controllers/Languages.Controller');

// Create new language (with auth and validation)
router.post('/create', auth, createLanguagesValidation, createLanguage);

// Update language (with auth and validation)
router.put('/update', auth, updateLanguagesValidation, updateLanguage);

// Get language by ID (with auth)
router.get('/get/:id',  getLanguageById);

// Get all languages (with auth)
router.get('/get-all',  getAllLanguages);

module.exports = router;
