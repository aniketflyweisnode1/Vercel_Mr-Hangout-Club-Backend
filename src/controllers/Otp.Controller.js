const Otp = require('../models/Otp.Model');
const OtpType = require('../models/OtpType.Model');
const User = require('../models/User.Model');

// Helper function to populate OTP relations
const populateOtpRelations = async (otp) => {
  const otpObj = otp.toObject ? otp.toObject() : otp;

  // Fetch OTP type data
  const otpType = await OtpType.findOne({ otp_type_id: otp.otp_type });
  otpObj.otpType = otpType ? { name: otpType.name, otp_type_id: otpType.otp_type_id } : null;

  // Fetch user data
  const user = await User.findOne({ User_id: otp.user_id });
  otpObj.user = user ? { name: user.name, email: user.email, mobile: user.mobile } : null;

  // Fetch CreateBy user data
  if (otp.CreateBy) {
    const createByUser = await User.findOne({ User_id: otp.CreateBy });
    otpObj.createByUser = createByUser ? { name: createByUser.name, email: createByUser.email } : null;
  }

  // Fetch UpdatedBy user data
  if (otp.UpdatedBy) {
    const updatedByUser = await User.findOne({ User_id: otp.UpdatedBy });
    otpObj.updatedByUser = updatedByUser ? { name: updatedByUser.name, email: updatedByUser.email } : null;
  }

  return otpObj;
};

// Create a new OTP
const createOtp = async (req, res) => {
  try {
    const {
      mobile,
      otp_type,
      Status = true
    } = req.body;

    const otp_code = Math.floor(100000 + Math.random() * 900000);

    // Check if OTP type exists
    const otpTypeExists = await OtpType.findOne({ otp_type_id: otp_type });
    if (!otpTypeExists) {
      return res.status(400).json({
        success: false,
        message: 'OTP type not found'
      });
    }

    // Check if user exists
    const userExists = await User.findOne({ mobile: mobile });
    if (!userExists) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    // Use the user_id from the found user
    const user_id = userExists.User_id;

    // Check if OTP already exists for this user and type
    const existingOtp = await Otp.findOne({
      user_id: user_id,
      otp_type: otp_type,
      Status: true
    });

    if (existingOtp) {
      return res.status(400).json({
        success: false,
        message: 'OTP already exists for this user and type'
      });
    }

    const otpData = {
      user_id: user_id,
      mobile,
      otp_code: otp_code.toString(), // Convert to string as per model requirement
      otp_type: otp_type,
      expires_at: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes from now
      max_attempts: 3,
      Status,
      CreateBy: user_id, // Handle case where user might not be authenticated
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const otp = new Otp(otpData);
    await otp.save();

    // Populate relations manually
    const otpWithRelations = await populateOtpRelations(otp);

    res.status(201).json({
      success: true,
      message: 'OTP created successfully',
      data: otpWithRelations
    });

  } catch (error) {
    console.error('Error creating OTP:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all OTPs
const getAllOtps = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, otp_type, user_id } = req.query;

    let query = {};

    // Search functionality
    if (search) {
      query.$or = [
        { mobile: { $regex: search, $options: 'i' } },
        { otp_code: { $regex: search, $options: 'i' } }
      ];
    }

    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    // OTP type filter
    if (otp_type) {
      query.otp_type = Number(otp_type);
    }

    // User filter
    if (user_id) {
      query.user_id = Number(user_id);
    }

    const otps = await Otp.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    // Populate relations manually
    const otpsWithRelations = await Promise.all(otps.map(populateOtpRelations));

    const total = await Otp.countDocuments(query);

    res.status(200).json({
      success: true,
      data: otpsWithRelations,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });

  } catch (error) {
    console.error('Error fetching OTPs:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get OTP by ID
const getOtpById = async (req, res) => {
  try {
    const { id } = req.params;

    const otp = await Otp.findOne({ otp_id: parseInt(id) });

    if (!otp) {
      return res.status(404).json({
        success: false,
        message: 'OTP not found'
      });
    }

    // Populate relations manually
    const otpWithRelations = await populateOtpRelations(otp);

    res.status(200).json({
      success: true,
      data: otpWithRelations
    });

  } catch (error) {
    console.error('Error fetching OTP:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update OTP
const updateOtp = async (req, res) => {
  try {
    const { id, mobile, otp_code, Status } = req.body;

    // Check if OTP exists
    const existingOtp = await Otp.findOne({ otp_id: parseInt(id) });
    if (!existingOtp) {
      return res.status(404).json({
        success: false,
        message: 'OTP not found'
      });
    }


    // Check if user exists (if provided)

    const userExists = await User.findOne({ mobile: mobile });
    if (!userExists) {
      return res.status(400).json({
        success: false,
        message: 'User not found'
      });
    }

    const user_id = userExists.User_id;

    const updateData = {
      ...(user_id && { user_id: Number(user_id) }),
      ...(mobile && { mobile }),
      ...(otp_code && { otp_code }),
      ...(Status !== undefined && { Status }),
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedOtp = await Otp.findOneAndUpdate(
      { otp_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Populate relations manually
    const otpWithRelations = await populateOtpRelations(updatedOtp);

    res.status(200).json({
      success: true,
      message: 'OTP updated successfully',
      data: otpWithRelations
    });

  } catch (error) {
    console.error('Error updating OTP:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete OTP
const deleteOtp = async (req, res) => {
  try {
    const { id } = req.params;

    const otp = await Otp.findOne({ otp_id: parseInt(id) });
    if (!otp) {
      return res.status(404).json({
        success: false,
        message: 'OTP not found'
      });
    }

    await Otp.findOneAndDelete({ otp_id: parseInt(id) });

    res.status(200).json({
      success: true,
      message: 'OTP deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting OTP:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete OTP (update status to false)
const softDeleteOtp = async (req, res) => {
  try {
    const { id } = req.params;

    const otp = await Otp.findOne({ otp_id: parseInt(id) });
    if (!otp) {
      return res.status(404).json({
        success: false,
        message: 'OTP not found'
      });
    }

    const updatedOtp = await Otp.findOneAndUpdate(
      { otp_id: parseInt(id) },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Populate relations manually
    const otpWithRelations = await populateOtpRelations(updatedOtp);

    res.status(200).json({
      success: true,
      message: 'OTP deactivated successfully',
      data: otpWithRelations
    });

  } catch (error) {
    console.error('Error deactivating OTP:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createOtp,
  getAllOtps,
  getOtpById,
  updateOtp,
  deleteOtp,
  softDeleteOtp
};
