const express = require('express');
const router = express.Router();
const {
  createNotification,
  getAllNotifications,
  getNotificationById,
  updateNotification,
  deleteNotification,
  softDeleteNotification
} = require('../../../controllers/Notification.Controller');

const {
  validateCreateNotification,
  validateUpdateNotification,
  handleValidationErrors
} = require('../../../middleware/notificationValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create notification (with auth) 2025-08-12
router.post(
  '/create',
  auth,
  validateCreateNotification,
  handleValidationErrors,
  createNotification
);

// Get all notifications (with auth) 2025-08-12
router.get(
  '/all',
  auth,
  getAllNotifications
);

// Get notification by ID (with auth) 2025-08-12
router.get(
  '/:id',
  auth,
  getNotificationById
);

// Update notification (with auth) 2025-08-12
router.put(
  '/update',
  auth,
  validateUpdateNotification,
  handleValidationErrors,
  updateNotification
);

// Delete notification (with auth) 2025-08-12
router.delete(
  '/:id',
  auth,
  deleteNotification
);

  // Soft delete notification (with auth) 2025-08-12
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteNotification
);

module.exports = router;
