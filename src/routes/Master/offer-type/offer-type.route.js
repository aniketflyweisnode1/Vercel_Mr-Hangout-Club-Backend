const express = require('express');
const router = express.Router();
const {
  createOfferType,
  getAllOfferTypes,
  getOfferTypeById,
  updateOfferType,
  deleteOfferType,
  softDeleteOfferType
} = require('../../../controllers/Offer_type.Controller');

const {
  validateCreateOfferType,
  validateUpdateOfferType,
  handleValidationErrors
} = require('../../../middleware/offerTypeValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create offer type (with auth) 2025-08-12
router.post(
  '/create',
  auth,
  validateCreateOfferType,
  handleValidationErrors,
  createOfferType
);

// Get all offer types (with auth) 2025-08-12
router.get(
  '/all',
  auth,
  getAllOfferTypes
);

// Get offer type by ID (with auth) 2025-08-12
router.get(
  '/:id',
  auth,
  getOfferTypeById
);

// Update offer type (with auth) 2025-08-12
router.put(
  '/update',
  auth,
  validateUpdateOfferType,
  handleValidationErrors,
  updateOfferType
);

// Delete offer type (with auth) 2025-08-12
router.delete(
  '/:id',
  auth,
  deleteOfferType
);

// Soft delete offer type (with auth) 2025-08-12
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteOfferType
);

module.exports = router;
