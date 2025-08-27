const express = require('express');
const router = express.Router();
const {
  createNotificationMapUser,
  getAllNotificationMapUsers,
  getNotificationMapUserById,
  updateNotificationMapUser,
  markAsRead,
  deleteNotificationMapUser,
  softDeleteNotificationMapUser
} = require('../../../controllers/Notification_Map_User.Controller');

const {
  validateCreateNotificationMapUser,
  validateUpdateNotificationMapUser,
  handleValidationErrors
} = require('../../../middleware/notificationMapUserValidation');

const { auth } = require('../../../middleware/authMiddleware');

// Create notification mapping (with auth) 2025-08-12
router.post(
  '/create',
  auth,
  validateCreateNotificationMapUser,
  handleValidationErrors,
  createNotificationMapUser
);

// Get all notification mappings (with auth) 2025-08-12
router.get(
  '/all',
  auth,
  getAllNotificationMapUsers
);

// Get notification mapping by ID (with auth) 2025-08-12
router.get(
  '/:id',
  auth,
  getNotificationMapUserById
);

// Update notification mapping (with auth) 2025-08-12
router.put(
  '/update',
  auth,
  validateUpdateNotificationMapUser,
  handleValidationErrors,
  updateNotificationMapUser
);

// Mark notification as read (with auth) 2025-08-12
router.patch(
  '/mark-read/:id',
  auth,
  markAsRead
);

// Delete notification mapping (with auth) 2025-08-12
router.delete(
  '/:id',
  auth,
  deleteNotificationMapUser
);

// Soft delete notification mapping (with auth) 2025-08-12
router.patch(
  '/deactivate/:id',
  auth,
  softDeleteNotificationMapUser
);

module.exports = router;
