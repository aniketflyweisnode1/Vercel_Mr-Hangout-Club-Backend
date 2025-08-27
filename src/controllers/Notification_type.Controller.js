const Notification_type = require('../models/Notification_type.Model');
const User = require('../models/User.Model');

// Helper function to populate Notification_type relations
const populateNotificationTypeRelations = async (notificationType) => {
  const notificationTypeObj = notificationType.toObject ? notificationType.toObject() : notificationType;

  // Fetch CreateBy user data
  if (notificationType.CreateBy) {
    const createByUser = await User.findOne({ User_id: notificationType.CreateBy });
    notificationTypeObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (notificationType.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: notificationType.UpdatedBy });
    notificationTypeObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return notificationTypeObj;
};

// Create a new notification type
const createNotificationType = async (req, res) => {
  try {
    const {
      name,
      Description,
      Status = true
    } = req.body;

    // Check if notification type already exists with same name
    const existingNotificationType = await Notification_type.findOne({ name });

    if (existingNotificationType) {
      return res.status(400).json({
        success: false,
        message: 'Notification type with this name already exists'
      });
    }

    const notificationTypeData = {
      name,
      Description,
      Status,
      CreateBy: req.user?.user_id || null,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const notificationType = new Notification_type(notificationTypeData);
    await notificationType.save();

    res.status(201).json({
      success: true,
      message: 'Notification type created successfully',
      data: notificationType
    });

  } catch (error) {
    console.error('Error creating notification type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all notification types
const getAllNotificationTypes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const notificationTypes = await Notification_type.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    const total = await Notification_type.countDocuments(query);

    const populatedNotificationTypes = await Promise.all(notificationTypes.map(populateNotificationTypeRelations));

    res.status(200).json({
      success: true,
      data: populatedNotificationTypes,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching notification types:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get notification type by ID
const getNotificationTypeById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const notificationType = await Notification_type.findOne({ notification_type_id: id });

    if (!notificationType) {
      return res.status(404).json({
        success: false,
        message: 'Notification type not found'
      });
    }

    const populatedNotificationType = await populateNotificationTypeRelations(notificationType);

    res.status(200).json({
      success: true,
      data: populatedNotificationType
    });

  } catch (error) {
    console.error('Error fetching notification type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update notification type
const updateNotificationType = async (req, res) => {
  try {
    const { 
      id, 
      name, 
      Description, 
      Status 
    } = req.body;

    // Check if notification type exists
    const existingNotificationType = await Notification_type.findOne({ notification_type_id: id });
    if (!existingNotificationType) {
      return res.status(404).json({
        success: false,
        message: 'Notification type not found'
      });
    }

    // Check if name is already taken by another notification type
    if (name && name !== existingNotificationType.name) {
      const duplicateNotificationType = await Notification_type.findOne({
        name,
        notification_type_id: { $ne: id }
      });

      if (duplicateNotificationType) {
        return res.status(400).json({
          success: false,
          message: 'Notification type with this name already exists'
        });
      }
    }

    const updateData = {
      ...req.body,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedNotificationType = await Notification_type.findOneAndUpdate(
      { notification_type_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    const populatedUpdatedNotificationType = await populateNotificationTypeRelations(updatedNotificationType);

    res.status(200).json({
      success: true,
      message: 'Notification type updated successfully',
      data: populatedUpdatedNotificationType
    });

  } catch (error) {
    console.error('Error updating notification type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete notification type
const deleteNotificationType = async (req, res) => {
  try {
    const { id } = req.params;

    const notificationType = await Notification_type.findOne({ notification_type_id: id });
    if (!notificationType) {
      return res.status(404).json({
        success: false,
        message: 'Notification type not found'
      });
    }

    await Notification_type.findOneAndDelete({ notification_type_id: id });

    res.status(200).json({
      success: true,
      message: 'Notification type deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting notification type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete notification type (update status to false)
const softDeleteNotificationType = async (req, res) => {
  try {
    const { id } = req.params;

    const notificationType = await Notification_type.findOne({ notification_type_id: id });
    if (!notificationType) {
      return res.status(404).json({
        success: false,
        message: 'Notification type not found'
      });
    }

    const updatedNotificationType = await Notification_type.findOneAndUpdate(
      { notification_type_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    const populatedUpdatedNotificationType = await populateNotificationTypeRelations(updatedNotificationType);

    res.status(200).json({
      success: true,
      message: 'Notification type deactivated successfully',
      data: populatedUpdatedNotificationType
    });

  } catch (error) {
    console.error('Error deactivating notification type:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createNotificationType,
  getAllNotificationTypes,
  getNotificationTypeById,
  updateNotificationType,
  deleteNotificationType,
  softDeleteNotificationType
};
