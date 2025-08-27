const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createDailyAstroBoost,
  getAllDailyAstroBoosts,
  getDailyAstroBoostById,
  updateDailyAstroBoost,
  deleteDailyAstroBoost,
  softDeleteDailyAstroBoost
} = require('../../../controllers/Daily_Astro_boost.Controller');
const {
  validateCreateDailyAstroBoost,
  validateUpdateDailyAstroBoost,
  handleValidationErrors
} = require('../../../middleware/dailyAstroBoostValidation');

// Create daily astro boost (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateDailyAstroBoost, handleValidationErrors, createDailyAstroBoost);

// Get all daily astro boosts (with auth) 2025-08-13
router.get('/all', auth, getAllDailyAstroBoosts);

// Get daily astro boost by ID (with auth) 2025-08-13
router.get('/:id', auth, getDailyAstroBoostById);

// Update daily astro boost (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateDailyAstroBoost, handleValidationErrors, updateDailyAstroBoost);

// Delete daily astro boost (with auth) 2025-08-13
router.delete('/:id', auth, deleteDailyAstroBoost);

// Soft delete daily astro boost (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteDailyAstroBoost);

module.exports = router;
