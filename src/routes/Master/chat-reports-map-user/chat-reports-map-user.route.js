const express = require('express');
const router = express.Router();
const {
  createReportMapUser,
  getAllReportMapUsers,
  getReportMapUserById,
  updateReportMapUser,
  deleteReportMapUser,
  softDeleteReportMapUser
} = require('../../../controllers/Chat_Reports_Map_User.Controller');

const {
  validateCreateReportMapUser,
  validateUpdateReportMapUser,
  handleValidationErrors
} = require('../../../middleware/chatReportsMapUserValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create report map user (with auth) 2025-08-21
router.post(
  '/create',
  auth,
  validateCreateReportMapUser,
  handleValidationErrors,
  createReportMapUser
);

// Get all report map users (with auth) 2025-08-21
router.get(
  '/all',
  auth,
  getAllReportMapUsers
);

// Get report map user by ID (with auth) 2025-08-21
router.get(
  '/:id',
  auth,
  getReportMapUserById
);

// Update report map user (with auth) 2025-08-21
router.put(
  '/update',
  auth,
  validateUpdateReportMapUser,
  handleValidationErrors,
  updateReportMapUser
);

// Delete report map user (with auth) 2025-08-21
router.delete(
  '/:id',
  auth,
  deleteReportMapUser
);

// Soft delete report map user (with auth) 2025-08-21
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteReportMapUser
);

module.exports = router;
