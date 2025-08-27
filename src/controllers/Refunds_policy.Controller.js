const Refunds_policy = require('../models/Refunds_policy.Model');
const User = require('../models/User.Model');

// Create a new refunds policy
const createRefundsPolicy = async (req, res) => {
  try {
    const { Emozi, policy, Description } = req.body;

    // Validate required fields
    if (!Emozi || !policy) {
      return res.status(400).json({
        success: false,
        message: 'Emoji and policy are required'
      });
    }

    const refundsPolicy = new Refunds_policy({
      Emozi,
      policy,
      Description,
      CreateBy: req.user.user_id
    });

    await refundsPolicy.save();

    res.status(201).json({
      success: true,
      message: 'Refunds policy created successfully',
      data: refundsPolicy
    });
  } catch (error) {
    console.error('Error creating refunds policy:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all refunds policies with pagination and search
const getAllRefundsPolicies = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const skip = (page - 1) * limit;

    let query = { Status: true };

    // Add search functionality
    if (search) {
      query.$or = [
        { Emozi: { $regex: search, $options: 'i' } },
        { policy: { $regex: search, $options: 'i' } },
        { Description: { $regex: search, $options: 'i' } }
      ];
    }

    const refundsPolicies = await Refunds_policy.find(query)
      .sort({ Refunds_policy_id: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Manually populate user data
    const populatedRefundsPolicies = await Promise.all(refundsPolicies.map(async (refundsPolicy) => {
      const creator = await User.findOne({ User_id: refundsPolicy.CreateBy }, 'name email mobile');
      const updater = refundsPolicy.UpdatedBy ? await User.findOne({ User_id: refundsPolicy.UpdatedBy }, 'name email mobile') : null;

      return {
        ...refundsPolicy.toObject(),
        CreateBy: creator,
        UpdatedBy: updater
      };
    }));

    const totalRefundsPolicies = await Refunds_policy.countDocuments(query);

    res.status(200).json({
      success: true,
      message: 'Refunds policies retrieved successfully',
      data: populatedRefundsPolicies,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalRefundsPolicies / limit),
        totalItems: totalRefundsPolicies,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getting refunds policies:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get refunds policy by ID
const getRefundsPolicyById = async (req, res) => {
  try {
    const { id } = req.params;

    const refundsPolicy = await Refunds_policy.findOne({ 
      Refunds_policy_id: parseInt(id), 
      Status: true 
    });

    if (!refundsPolicy) {
      return res.status(404).json({
        success: false,
        message: 'Refunds policy not found'
      });
    }

    // Manually populate user data
    const creator = await User.findOne({ User_id: refundsPolicy.CreateBy }, 'name email mobile');
    const updater = refundsPolicy.UpdatedBy ? await User.findOne({ User_id: refundsPolicy.UpdatedBy }, 'name email mobile') : null;

    const populatedRefundsPolicy = {
      ...refundsPolicy.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Refunds policy retrieved successfully',
      data: populatedRefundsPolicy
    });
  } catch (error) {
    console.error('Error getting refunds policy by ID:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update refunds policy
const updateRefundsPolicy = async (req, res) => {
  try {
    const { id, Emozi, policy, Description } = req.body;

    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Refunds policy ID is required'
      });
    }

    const refundsPolicy = await Refunds_policy.findOne({ 
      Refunds_policy_id: parseInt(id), 
      Status: true 
    });

    if (!refundsPolicy) {
      return res.status(404).json({
        success: false,
        message: 'Refunds policy not found'
      });
    }

    const updateData = {
      ...(Emozi && { Emozi }),
      ...(policy && { policy }),
      ...(Description && { Description }),
      UpdatedBy: req.user.user_id,
      UpdatedAt: new Date()
    };

    const updatedRefundsPolicy = await Refunds_policy.findOneAndUpdate(
      { Refunds_policy_id: parseInt(id) },
      updateData,
      { new: true }
    );

    // Manually populate user data
    const creator = await User.findOne({ User_id: updatedRefundsPolicy.CreateBy }, 'name email mobile');
    const updater = updatedRefundsPolicy.UpdatedBy ? await User.findOne({ User_id: updatedRefundsPolicy.UpdatedBy }, 'name email mobile') : null;

    const populatedUpdatedRefundsPolicy = {
      ...updatedRefundsPolicy.toObject(),
      CreateBy: creator,
      UpdatedBy: updater
    };

    res.status(200).json({
      success: true,
      message: 'Refunds policy updated successfully',
      data: populatedUpdatedRefundsPolicy
    });
  } catch (error) {
    console.error('Error updating refunds policy:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createRefundsPolicy,
  getAllRefundsPolicies,
  getRefundsPolicyById,
  updateRefundsPolicy
};
