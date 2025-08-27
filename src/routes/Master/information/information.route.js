const express = require('express');
const router = express.Router();
const {
  createInformation,
  getAllInformation,
  getInformationById,
  updateInformation,
  deleteInformation,
  softDeleteInformation
} = require('../../../controllers/Information.Controller');

const {
  validateCreateInformation,
  validateUpdateInformation,
  handleValidationErrors
} = require('../../../middleware/informationValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create information (with auth)
router.post(
  '/create',
  auth,
  validateCreateInformation,
  handleValidationErrors,
  createInformation
);

// Get all information (with auth)
router.get(
  '/all',
  auth,
  getAllInformation
);

// Get information by ID (with auth)
router.get(
  '/:id',
  auth,
  getInformationById
);

// Update information (with auth)
router.put(
  '/update',
  auth,
  validateUpdateInformation,
  handleValidationErrors,
  updateInformation
);

// Delete information (with auth)
router.delete(
  '/:id',
  auth,
  deleteInformation
);

// Soft delete information (deactivate) (with auth)
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteInformation
);

module.exports = router;
