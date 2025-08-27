const express = require('express');
const router = express.Router();
const {
  createTrendingVibe,
  getAllTrendingVibes,
  getTrendingVibeById,
  updateTrendingVibe,
  deleteTrendingVibe,
  softDeleteTrendingVibe
} = require('../../../controllers/Trending_vibes.Controller');

const {
  validateCreateTrendingVibe,
  validateUpdateTrendingVibe,
  handleValidationErrors
} = require('../../../middleware/trendingVibesValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create trending vibe (with auth) 2025-08-12
router.post(
  '/create',
  auth,
  validateCreateTrendingVibe,
  handleValidationErrors,
  createTrendingVibe
);

// Get all trending vibes (with auth) 2025-08-12
router.get(
  '/all',
  auth,
  getAllTrendingVibes
);

// Get trending vibe by ID (with auth) 2025-08-12
router.get(
  '/:id',
  auth,
  getTrendingVibeById
);

// Update trending vibe (with auth) 2025-08-12
router.put(
  '/update',
  auth,
  validateUpdateTrendingVibe,
  handleValidationErrors,
  updateTrendingVibe
);

// Delete trending vibe (with auth) 2025-08-12
router.delete(
  '/:id',
  auth,
  deleteTrendingVibe
);

// Soft delete trending vibe (with auth) 2025-08-12
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteTrendingVibe
);

module.exports = router;
