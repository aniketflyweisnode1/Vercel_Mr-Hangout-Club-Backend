const Notification_Map_User = require('../models/Notification_Map_User.Model');
const Notification = require('../models/Notification.Model');
const User = require('../models/User.Model');

// Helper function to populate Notification_Map_User relations
const populateNotificationMapUserRelations = async (notificationMapUser) => {
  const notificationMapUserObj = notificationMapUser.toObject ? notificationMapUser.toObject() : notificationMapUser;

  // Fetch notification data
  const notification = await Notification.findOne({ notification_id: notificationMapUser.notification_id });
  notificationMapUserObj.notification = notification ? { 
    notification_text: notification.notification_text, 
    notification_emozi: notification.notification_emozi,
    notification_id: notification.notification_id
  } : null;

  // Fetch user data
  const user = await User.findOne({ User_id: notificationMapUser.User_id });
  notificationMapUserObj.user = user ? { name: user.name, email: user.email, User_id: user.User_id } : null;

  // Fetch CreateBy user data
  if (notificationMapUser.CreateBy) {
    const createByUser = await User.findOne({ User_id: notificationMapUser.CreateBy });
    notificationMapUserObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (notificationMapUser.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: notificationMapUser.UpdatedBy });
    notificationMapUserObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return notificationMapUserObj;
};

// Create a new notification map user
const createNotificationMapUser = async (req, res) => {
  try {
    const {
      notification_id,
      User_id,
      isRead = false,
      Status = true
    } = req.body;

    // Validate notification_id
    const notification = await Notification.findOne({ 
      notification_id: notification_id, 
      Status: true 
    });
    if (!notification) {
      return res.status(400).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Validate User_id
    const user = await User.findOne({ 
      User_id: User_id, 
      Status: true 
    });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if mapping already exists
    const existingMapping = await Notification_Map_User.findOne({
      notification_id: notification_id,
      User_id: User_id
    });

    if (existingMapping) {
      return res.status(400).json({
        success: false,
        message: 'Notification mapping for this user already exists'
      });
    }

    const notificationMapUserData = {
      notification_id: Number(notification_id),
      User_id: Number(User_id),
      isRead,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const notificationMapUser = new Notification_Map_User(notificationMapUserData);
    await notificationMapUser.save();

    res.status(201).json({
      success: true,
      message: 'Notification mapping created successfully',
      data: notificationMapUser
    });

  } catch (error) {
    console.error('Error creating notification mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all notification mappings
const getAllNotificationMapUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, notification_id, User_id, isRead } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { notification_id: { $regex: search, $options: 'i' } },
        { User_id: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // Notification filter
    if (notification_id) {
      query.notification_id = Number(notification_id);
    }

    // User filter
    if (User_id) {
      query.User_id = Number(User_id);
    }

    // Read status filter
    if (isRead !== undefined) {
      query.isRead = isRead === 'true';
    }

    const notificationMappings = await Notification_Map_User.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    const total = await Notification_Map_User.countDocuments(query);

    const populatedMappings = await Promise.all(notificationMappings.map(async (mapping) => {
      return populateNotificationMapUserRelations(mapping);
    }));

    res.status(200).json({
      success: true,
      data: populatedMappings,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching notification mappings:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get notification mapping by ID
const getNotificationMapUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const notificationMapping = await Notification_Map_User.findOne({ notification_Map_id: id });

    if (!notificationMapping) {
      return res.status(404).json({
        success: false,
        message: 'Notification mapping not found'
      });
    }

    const populatedMapping = await populateNotificationMapUserRelations(notificationMapping);

    res.status(200).json({
      success: true,
      data: populatedMapping
    });

  } catch (error) {
    console.error('Error fetching notification mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update notification mapping
const updateNotificationMapUser = async (req, res) => {
  try {
    const { 
      id, 
      notification_id,
      User_id,
      isRead,
      Status 
    } = req.body;

    // Check if notification mapping exists
    const existingMapping = await Notification_Map_User.findOne({ notification_Map_id: id });
    if (!existingMapping) {
      return res.status(404).json({
        success: false,
        message: 'Notification mapping not found'
      });
    }

    // Validate notification_id if provided
    if (notification_id) {
      const notification = await Notification.findOne({ 
        notification_id: parseInt(notification_id), 
        Status: true 
      });
      if (!notification) {
        return res.status(400).json({
          success: false,
          message: 'Notification not found'
        });
      }
    }

    // Validate User_id if provided
    if (User_id) {
      const user = await User.findOne({ 
        User_id: parseInt(User_id), 
        Status: true 
      });
      if (!user) {
        return res.status(400).json({
          success: false,
          message: 'User not found'
        });
      }
    }

    const updateData = {
      ...req.body,
      notification_id: notification_id ? Number(notification_id) : undefined,
      User_id: User_id ? Number(User_id) : undefined,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedMapping = await Notification_Map_User.findOneAndUpdate(
      { notification_Map_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    const populatedMapping = await populateNotificationMapUserRelations(updatedMapping);

    res.status(200).json({
      success: true,
      message: 'Notification mapping updated successfully',
      data: populatedMapping
    });

  } catch (error) {
    console.error('Error updating notification mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Mark notification as read
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notificationMapping = await Notification_Map_User.findOne({ notification_Map_id: id });
    if (!notificationMapping) {
      return res.status(404).json({
        success: false,
        message: 'Notification mapping not found'
      });
    }

    const updatedMapping = await Notification_Map_User.findOneAndUpdate(
      { notification_Map_id: id },
      {
        isRead: true,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    const populatedMapping = await populateNotificationMapUserRelations(updatedMapping);

    res.status(200).json({
      success: true,
      message: 'Notification marked as read successfully',
      data: populatedMapping
    });

  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete notification mapping
const deleteNotificationMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const notificationMapping = await Notification_Map_User.findOne({ notification_Map_id: id });
    if (!notificationMapping) {
      return res.status(404).json({
        success: false,
        message: 'Notification mapping not found'
      });
    }

    await Notification_Map_User.findOneAndDelete({ notification_Map_id: id });

    res.status(200).json({
      success: true,
      message: 'Notification mapping deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting notification mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete notification mapping (update status to false)
const softDeleteNotificationMapUser = async (req, res) => {
  try {
    const { id } = req.params;

    const notificationMapping = await Notification_Map_User.findOne({ notification_Map_id: id });
    if (!notificationMapping) {
      return res.status(404).json({
        success: false,
        message: 'Notification mapping not found'
      });
    }

    const updatedMapping = await Notification_Map_User.findOneAndUpdate(
      { notification_Map_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    const populatedMapping = await populateNotificationMapUserRelations(updatedMapping);

    res.status(200).json({
      success: true,
      message: 'Notification mapping deactivated successfully',
      data: populatedMapping
    });

  } catch (error) {
    console.error('Error deactivating notification mapping:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createNotificationMapUser,
  getAllNotificationMapUsers,
  getNotificationMapUserById,
  updateNotificationMapUser,
  markAsRead,
  deleteNotificationMapUser,
  softDeleteNotificationMapUser
};
