const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createDailyAstroBoostMapUser,
  getAllDailyAstroBoostMapUsers,
  getDailyAstroBoostMapUserById,
  getDailyAstroBoostMapUsersByUserId,
  updateDailyAstroBoostMapUser,
  deleteDailyAstroBoostMapUser,
  softDeleteDailyAstroBoostMapUser
} = require('../../../controllers/Daily_Astro_boost_map_user.Controller');
const {
  validateCreateDailyAstroBoostMapUser,
  validateUpdateDailyAstroBoostMapUser,
  handleValidationErrors
} = require('../../../middleware/dailyAstroBoostMapUserValidation');

// Create daily astro boost map user (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateDailyAstroBoostMapUser, handleValidationErrors, createDailyAstroBoostMapUser);

// Get all daily astro boost map users (with auth) 2025-08-13
router.get('/all', auth, getAllDailyAstroBoostMapUsers);

// Get daily astro boost map user by ID (with auth) 2025-08-13
router.get('/:id', auth, getDailyAstroBoostMapUserById);

// Get daily astro boost map users by user ID (with auth) 2025-08-13
router.get('/user/:user_id', auth, getDailyAstroBoostMapUsersByUserId);

// Update daily astro boost map user (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateDailyAstroBoostMapUser, handleValidationErrors, updateDailyAstroBoostMapUser);

// Delete daily astro boost map user (with auth) 2025-08-13
router.delete('/:id', auth, deleteDailyAstroBoostMapUser);

// Soft delete daily astro boost map user (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteDailyAstroBoostMapUser);

module.exports = router;
