const Notification = require('../models/Notification.Model');
const Notification_type = require('../models/Notification_type.Model');
const User = require('../models/User.Model');

// Helper function to populate Notification relations
const populateNotificationRelations = async (notification) => {
  const notificationObj = notification.toObject ? notification.toObject() : notification;

  // Fetch notification type data
  const notificationType = await Notification_type.findOne({ notification_type_id: notification.notification_type_id });
  notificationObj.notificationType = notificationType ? { name: notificationType.name, notification_type_id: notificationType.notification_type_id } : null;

  // Fetch CreateBy user data
  if (notification.CreateBy) {
    const createByUser = await User.findOne({ User_id: notification.CreateBy });
    notificationObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (notification.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: notification.UpdatedBy });
    notificationObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return notificationObj;
};

// Create a new notification
const createNotification = async (req, res) => {
  try {
    const {
      notification_type_id,
      notification_text,
      notification_emozi,
      Description,
      Status = true
    } = req.body;

    // Validate notification_type_id
    const notificationType = await Notification_type.findOne({ 
      notification_type_id: notification_type_id, 
      Status: true 
    });
    if (!notificationType) {
      return res.status(400).json({
        success: false,
        message: 'Notification type not found'
      });
    }

    const notificationData = {
      notification_type_id: Number(notification_type_id),
      notification_text,
      notification_emozi,
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const notification = new Notification(notificationData);
    await notification.save();

    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      data: notification
    });

  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all notifications
const getAllNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, notification_type_id } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { notification_text: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } },
        { notification_emozi: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Notification type filter
    if (notification_type_id) {
      query.notification_type_id = Number(notification_type_id);
    }

    const notifications = await Notification.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    const total = await Notification.countDocuments(query);

    const populatedNotifications = await Promise.all(notifications.map(populateNotificationRelations));

    res.status(200).json({
      success: true,
      data: populatedNotifications,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get notification by ID
const getNotificationById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const notification = await Notification.findOne({ notification_id: id });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    const populatedNotification = await populateNotificationRelations(notification);

    res.status(200).json({
      success: true,
      data: populatedNotification
    });

  } catch (error) {
    console.error('Error fetching notification:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update notification
const updateNotification = async (req, res) => {
  try {
    const { 
      id, 
      notification_type_id,
      notification_text,
      notification_emozi,
      Description, 
      Status 
    } = req.body;

    // Check if notification exists
    const existingNotification = await Notification.findOne({ notification_id: id });
    if (!existingNotification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Validate notification_type_id if provided
    if (notification_type_id) {
      const notificationType = await Notification_type.findOne({ 
        notification_type_id: parseInt(notification_type_id), 
        Status: true 
      });
      if (!notificationType) {
        return res.status(400).json({
          success: false,
          message: 'Notification type not found'
        });
      }
    }

    const updateData = {
      ...req.body,
      notification_type_id: notification_type_id ? Number(notification_type_id) : undefined,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedNotification = await Notification.findOneAndUpdate(
      { notification_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    const populatedUpdatedNotification = await populateNotificationRelations(updatedNotification);

    res.status(200).json({
      success: true,
      message: 'Notification updated successfully',
      data: populatedUpdatedNotification
    });

  } catch (error) {
    console.error('Error updating notification:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete notification
const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findOne({ notification_id: id });
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    await Notification.findOneAndDelete({ notification_id: id });

    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete notification (update status to false)
const softDeleteNotification = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findOne({ notification_id: id });
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    const updatedNotification = await Notification.findOneAndUpdate(
      { notification_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    const populatedUpdatedNotification = await populateNotificationRelations(updatedNotification);

    res.status(200).json({
      success: true,
      message: 'Notification deactivated successfully',
      data: populatedUpdatedNotification
    });

  } catch (error) {
    console.error('Error deactivating notification:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createNotification,
  getAllNotifications,
  getNotificationById,
  updateNotification,
  deleteNotification,
  softDeleteNotification
};
