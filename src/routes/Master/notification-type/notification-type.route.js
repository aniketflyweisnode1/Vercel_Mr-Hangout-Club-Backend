const express = require('express');
const router = express.Router();
const {
  createNotificationType,
  getAllNotificationTypes,
  getNotificationTypeById,
  updateNotificationType,
  deleteNotificationType,
  softDeleteNotificationType
} = require('../../../controllers/Notification_type.Controller');

const {
  validateCreateNotificationType,
  validateUpdateNotificationType,
  handleValidationErrors
} = require('../../../middleware/notificationTypeValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create notification type (with auth) 2025-08-12
router.post(
  '/create',
  auth,
  validateCreateNotificationType,
  handleValidationErrors,
  createNotificationType
);

// Get all notification types (with auth) 2025-08-12
router.get(
  '/all',
  auth,
  getAllNotificationTypes
);

// Get notification type by ID (with auth) 2025-08-12
router.get(
  '/:id',
  auth,
  getNotificationTypeById
);

// Update notification type (with auth) 2025-08-12
router.put(
  '/update',
  auth,
  validateUpdateNotificationType,
  handleValidationErrors,
  updateNotificationType
);

// Delete notification type (with auth) 2025-08-12
router.delete(
  '/:id',
  auth,
  deleteNotificationType
);

// Soft delete notification type (with auth)
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteNotificationType
);

module.exports = router;
