const express = require('express');
const router = express.Router();
const {
  createCountry,
  getAllCountries,
  getCountryById,
  updateCountry,
  deleteCountry,
  softDeleteCountry
} = require('../../../controllers/Country.Controller.js');
const {
  validateCreateCountry,
  validateUpdateCountry,
  handleValidationErrors
} = require('../../../middleware/countryValidation');
const { auth } = require('../../../middleware/authMiddleware');

// Create a new country (requires auth) 2025-08-11
router.post('/create', auth, validateCreateCountry, handleValidationErrors, createCountry);

// Get all countries with pagination and search (requires auth) 2025-08-11
router.get('/getall',  getAllCountries);

// Get country by ID (requires auth) 2025-08-11
router.get('/getbyid/:id',  getCountryById);

// Update country (requires auth) 2025-08-11
router.put('/update', auth, validateUpdateCountry, handleValidationErrors, updateCountry);

// Delete country (hard delete) (requires auth) 2025-08-11
router.delete('/delete/:id', auth, deleteCountry);

// Soft delete country (deactivate) (requires auth) 2025-08-11
router.patch('/:id/deactivate', auth, softDeleteCountry);

module.exports = router;
