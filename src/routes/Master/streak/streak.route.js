const express = require('express');
const router = express.Router();
const {
  createStreak,
  getAllStreaks,
  getStreakById,
  updateStreak,
  deleteStreak,
  softDeleteStreak
} = require('../../../controllers/Streak.Controller');

const {
  validateCreateStreak,
  validateUpdateStreak,
  handleValidationErrors
} = require('../../../middleware/streakValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create streak (with auth)
router.post(
  '/create',
  auth,
  validateCreateStreak,
  handleValidationErrors,
  createStreak
);

// Get all streaks (with auth)
router.get(
  '/all',
  auth,
  getAllStreaks
);

// Get streak by ID (with auth)
router.get(
  '/:id',
  auth,
  getStreakById
);

// Update streak (with auth)
router.put(
  '/update',
  auth,
  validateUpdateStreak,
  handleValidationErrors,
  updateStreak
);

// Delete streak (with auth)
router.delete(
  '/:id',
  auth,
  deleteStreak
);

// Soft delete streak (deactivate) (with auth)
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteStreak
);

module.exports = router;
