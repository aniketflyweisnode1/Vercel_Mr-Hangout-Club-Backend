const express = require('express');
const router = express.Router();
const {
  createReport,
  getAllReports,
  getReportById,
  updateReport,
  deleteReport,
  softDeleteReport
} = require('../../../controllers/Chat_Reports.Controller');

const {
  validateCreateReport,
  validateUpdateReport,
  handleValidationErrors
} = require('../../../middleware/chatReportsValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create report (with auth) 2025-01-27
router.post(
  '/create',
  auth,
  validateCreateReport,
  handleValidationErrors,
  createReport
);

// Get all reports (with auth) 2025-01-27
router.get(
  '/all',
  auth,
  getAllReports
);

// Get report by ID (with auth) 2025-01-27
router.get(
  '/:id',
  auth,
  getReportById
);

// Update report (with auth) 2025-01-27
router.put(
  '/update',
  auth,
  validateUpdateReport,
  handleValidationErrors,
  updateReport
);

// Delete report (with auth) 2025-01-27
router.delete(
  '/:id',
  auth,
  deleteReport
);

// Soft delete report (with auth) 2025-01-27
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteReport
);

module.exports = router;
