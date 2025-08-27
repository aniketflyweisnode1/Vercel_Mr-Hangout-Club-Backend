const express = require('express');
const router = express.Router();
const {
  createOfferMapUser,
  getAllOfferMapUsers,
  getOfferMapUserById,
  updateOfferMapUser,
  deleteOfferMapUser,
  softDeleteOfferMapUser
} = require('../../../controllers/Offer_Map_User.Controller');

const {
  validateCreateOfferMapUser,
  validateUpdateOfferMapUser,
  handleValidationErrors
} = require('../../../middleware/offerMapUserValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create offer mapping (with auth) 2025-08-12
router.post(
  '/create',
  auth,
  validateCreateOfferMapUser,
  handleValidationErrors,
  createOfferMapUser
);

// Get all offer mappings (with auth) 2025-08-12
router.get(
  '/all',
  auth,
  getAllOfferMapUsers
);

// Get offer mapping by ID (with auth) 2025-08-12
router.get(
  '/:id',
  auth,
  getOfferMapUserById
);

// Update offer mapping (with auth) 2025-08-12
router.put(
  '/update',
  auth,
  validateUpdateOfferMapUser,
  handleValidationErrors,
  updateOfferMapUser
);

// Delete offer mapping (with auth) 2025-08-12
router.delete(
  '/:id',
  auth,
  deleteOfferMapUser
);

// Soft delete offer mapping (with auth)
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteOfferMapUser
);

module.exports = router;
