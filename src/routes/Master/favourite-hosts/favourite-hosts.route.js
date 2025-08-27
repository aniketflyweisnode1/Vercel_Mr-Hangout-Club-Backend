const express = require('express');
const router = express.Router();
const {
  createFavouriteHost,
  getAllFavouriteHosts,
  getFavouriteHostById,
  updateFavouriteHost,
  deleteFavouriteHost,
  softDeleteFavouriteHost
} = require('../../../controllers/Favourite_Hosts.Controller.js');
const {
  validateCreateFavouriteHost,
  validateUpdateFavouriteHost,
  handleValidationErrors
} = require('../../../middleware/favouriteHostsValidation');
const { auth } = require('../../../middleware/authMiddleware');

// Create a new favourite host (requires auth) 2025-01-27
router.post('/create', auth, validateCreateFavouriteHost, handleValidationErrors, createFavouriteHost);

// Get all favourite hosts with pagination and search (requires auth) 2025-01-27
router.get('/getall', auth, getAllFavouriteHosts);

// Get favourite host by ID (requires auth) 2025-01-27
router.get('/getbyid/:id', auth, getFavouriteHostById);

// Update favourite host (requires auth) 2025-01-27
router.put('/update', auth, validateUpdateFavouriteHost, handleValidationErrors, updateFavouriteHost);

// Delete favourite host (hard delete) (requires auth) 2025-01-27
router.delete('/delete/:id', auth, deleteFavouriteHost);

// Soft delete favourite host (deactivate) (requires auth) 2025-01-27
router.patch('/:id/deactivate', auth, softDeleteFavouriteHost);

module.exports = router;
