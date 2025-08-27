const express = require('express');
const router = express.Router();
const {
  createOffer,
  getAllOffers,
  getOfferById,
  updateOffer,
  deleteOffer,
  softDeleteOffer
} = require('../../../controllers/Offer.Controller');

const {
  validateCreateOffer,
  validateUpdateOffer,
  handleValidationErrors
} = require('../../../middleware/offerValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create offer (with auth) 2025-08-12
router.post(
  '/create',
  auth,
  validateCreateOffer,
  handleValidationErrors,
  createOffer
);

// Get all offers (with auth) 2025-08-12
router.get(
  '/all',
  auth,
  getAllOffers
);

// Get offer by ID (with auth) 2025-08-12
router.get(
  '/:id',
  auth,
  getOfferById
);

// Update offer (with auth) 2025-08-12
router.put(
  '/update',
  auth,
  validateUpdateOffer,
  handleValidationErrors,
  updateOffer
);

// Delete offer (with auth) 2025-08-12
router.delete(
  '/:id',
  auth,
  deleteOffer
);

// Soft delete offer (with auth)
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteOffer
);

module.exports = router;
