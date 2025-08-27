const express = require('express');
const router = express.Router();
const {
  createUserMood,
  getAllUserMoods,
  getUserMoodById,
  updateUserMood,
  deleteUserMood,
  softDeleteUserMood
} = require('../../../controllers/User_Moods.Controller');

const {
  validateCreateUserMood,
  validateUpdateUserMood,
  handleValidationErrors
} = require('../../../middleware/userMoodsValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create user mood (with auth) 2025-08-12
router.post(
  '/create',
  auth,
  validateCreateUserMood,
  handleValidationErrors,
  createUserMood
);

// Get all user moods (with auth) 2025-08-12
router.get(
  '/all',
 
  getAllUserMoods
);

// Get user mood by ID (with auth) 2025-08-12
router.get(
  '/:id',

  getUserMoodById
);

// Update user mood (with auth) 2025-08-12
router.put(
  '/update',
  auth,
  validateUpdateUserMood,
  handleValidationErrors,
  updateUserMood
);

// Delete user mood (with auth) 2025-08-12
router.delete(
  '/:id',
  auth,
  deleteUserMood
);

// Soft delete user mood (with auth) 2025-08-12 
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteUserMood
);

module.exports = router;
