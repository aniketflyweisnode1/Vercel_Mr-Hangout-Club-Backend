const express = require('express');
const router = express.Router();
const {
  createCity,
  getAllCities,
  getCityById,
  updateCity,
  deleteCity,
  softDeleteCity
} = require('../../../controllers/City.Controller.js');
const {
  validateCreateCity,
  validateUpdateCity,
  handleValidationErrors
} = require('../../../middleware/cityValidation');
const { auth } = require('../../../middleware/authMiddleware');

// Create a new city (requires auth) 2025-08-11
router.post('/create', auth, validateCreateCity, handleValidationErrors, createCity);

// Get all cities with pagination and search (requires auth) 2025-08-11
router.get('/getall', getAllCities);

// Get city by ID (requires auth) 2025-08-11
router.get('/getbyid/:id', getCityById);

// Update city (requires auth) 2025-08-11
router.put('/update', auth, validateUpdateCity, handleValidationErrors, updateCity);

// Delete city (hard delete) (requires auth) 2025-08-11
router.delete('/delete/:id', auth, deleteCity);

// Soft delete city (deactivate) (requires auth) 2025-08-11
router.patch('/:id/deactivate', auth, softDeleteCity);

module.exports = router;
