const express = require('express');
const router = express.Router();
const {
  createMyCallHistory,
  getAllMyCallHistory,
  getMyCallHistoryById,
  updateMyCallHistory,
  deleteMyCallHistory,
  softDeleteMyCallHistory
} = require('../../../controllers/MyCallHistory.Controller');

const {
  validateCreateMyCallHistory,
  validateUpdateMyCallHistory,
  handleValidationErrors
} = require('../../../middleware/myCallHistoryValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create call history (with auth)
router.post(
  '/create',
  auth,
  validateCreateMyCallHistory,
  handleValidationErrors,
  createMyCallHistory
);

// Get all call history (with auth)
router.get(
  '/all',
  auth,
  getAllMyCallHistory
);

// Get call history by ID (with auth)
router.get(
  '/:id',
  auth,
  getMyCallHistoryById
);

// Update call history (with auth)
router.put(
  '/update',
  auth,
  validateUpdateMyCallHistory,
  handleValidationErrors,
  updateMyCallHistory
);

// Delete call history (with auth)
router.delete(
  '/:id',
  auth,
  deleteMyCallHistory
);

// Soft delete call history (deactivate) (with auth)
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteMyCallHistory
);

module.exports = router;
