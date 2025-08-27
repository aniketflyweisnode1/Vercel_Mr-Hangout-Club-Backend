const express = require('express');
const router = express.Router();
const {
  createUserType,
  getAllUserTypes,
  getUserTypeById,
  updateUserType,
  deleteUserType,
  softDeleteUserType
} = require('../../../controllers/User_type.Controller');

const {
  validateCreateUserType,
  validateUpdateUserType,
  handleValidationErrors
} = require('../../../middleware/userTypeValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create user type (with auth) 2025-08-12
router.post(
  '/create',
  auth,
  validateCreateUserType,
  handleValidationErrors,
  createUserType
);

// Get all user types (with auth) 2025-08-12
router.get(
  '/all',

  getAllUserTypes
);

// Get user type by ID (with auth) 2025-08-12
router.get(
  '/:id',
  getUserTypeById
);

// Update user type (with auth) 2025-08-12
router.put(
  '/update',
  auth,
  validateUpdateUserType,
  handleValidationErrors,
  updateUserType
);

// Delete user type (with auth) 2025-08-12
router.delete(
  '/:id',
  auth,
  deleteUserType
);

// Soft delete user type (with auth) 2025-08-12
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteUserType
);

module.exports = router;
