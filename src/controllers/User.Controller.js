const User = require('../models/User.Model');
const Country = require('../models/Country.Model');
const State = require('../models/State.Model');
const City = require('../models/City.Model');
const Level = require('../models/Level.Model');
const User_type = require('../models/User_type.Model');
const User_Moods = require('../models/User_Moods.Model');
const Otp = require('../models/Otp.Model');
const OtpType = require('../models/OtpType.Model');
const { populateUserRelations } = require('../utils/populateHelper');
const { createWalletsForUser } = require('./Wallet.Controller');

// Generate 6 digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Create a new user
const createUser = async (req, res) => {
  try {
    const {
      name,
      mobile,
      email,
      role_id,
      user_type_id,
      address,
      city_id,
      state_id,
      country_id,
      user_pic,
      gender,
      born_date,
      sparks_vibe,
      Background_color,
      ReferralCode,
      DOB,
      birth_time,
      birth_location,
      Relationship_status,
      Analysing,
      Status = true
    } = req.body;

    // Check if user already exists with same email or mobile
    const existingUser = await User.findOne({
      $or: [{ email }, { mobile }]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email or mobile number already exists'
      });
    }

    // Validate foreign key references
    const country = await Country.findOne({ country_id: country_id, Status: true });
    if (!country) {
      return res.status(400).json({
        success: false,
        message: 'Country not found'
      });
    }

    const state = await State.findOne({ state_id: state_id, Status: true });
    if (!state) {
      return res.status(400).json({
        success: false,
        message: 'State not found'
      });
    }

    const city = await City.findOne({ city_id: city_id, Status: true });
    if (!city) {
      return res.status(400).json({
        success: false,
        message: 'City not found'
      });
    }

    // Validate user_type_id if provided
    if (user_type_id) {
      const userType = await User_type.findOne({ User_type_id: user_type_id, Status: true });
      if (!userType) {
        return res.status(400).json({
          success: false,
          message: 'User type not found'
        });
      }
    }

    const userData = {
      name,
      mobile,
      email,
      role_id: Number(role_id),
      level_id: 1, // Default level_id
      user_type_id: user_type_id ? Number(user_type_id) : 1, // Default to 1 if not provided
      address,
      city_id: Number(city_id),
      state_id: Number(state_id),
      country_id: Number(country_id),
      user_pic,
      gender,
      born_date: born_date ? new Date(born_date) : null,
      sparks_vibe: sparks_vibe || [],
      Background_color,
      ReferralCode,
      DOB: DOB ? new Date(DOB) : null,
      birth_time,
      birth_location,
      Relationship_status: Relationship_status || 'Single',
      Analysing,
      Status,
      CreateBy: req.user?.user_id || null, // Set to current user's ID or null if not authenticated
      CreateAt: new Date(),
      UpdatedAt: new Date()
    };

    const user = new User(userData);
    await user.save();

    // Create wallets for the new user
    try {
      await createWalletsForUser(user.User_id, req.user?.user_id || null);
    } catch (walletError) {
      console.error('Error creating wallets for user:', walletError);
      // Don't fail the user creation if wallet creation fails
    }

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: user
    });

  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status } = req.query;
    
    let query = {};
    
    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Status filter
    if (status !== undefined) {
      query.Status = status === 'true';
    }

    const users = await User.find(query)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ CreateAt: -1 });

    const usersWithRelations = await Promise.all(users.map(populateUserRelations));

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: usersWithRelations,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findOne({ User_id: id });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Use the helper function to populate Number-based relations
    const userWithRelations = await populateUserRelations(user);

    res.status(200).json({
      success: true,
      data: userWithRelations
    });

  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update user
const updateUser = async (req, res) => {
  try {
    const { 
      id, 
      name, 
      mobile, 
      email, 
      role_id, 
      user_type_id,
      address, 
      city_id, 
      state_id, 
      country_id, 
      user_pic, 
      gender,
      born_date,
      sparks_vibe,
      Background_color,
      ReferralCode,
      DOB,
      birth_time,
      birth_location,
      Relationship_status,
      Analysing,
      Status 
    } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ User_id: id });
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if email or mobile is already taken by another user
    if (email || mobile) {
      const duplicateUser = await User.findOne({
        $or: [
          { email: email || existingUser.email },
          { mobile: mobile || existingUser.mobile }
        ],
        User_id: { $ne: id }
      });

      if (duplicateUser) {
        return res.status(400).json({
          success: false,
          message: 'Email or mobile number already exists'
        });
      }
    }

    // Validate foreign key references if they are being updated
    if (country_id) {
      const country = await Country.findOne({ country_id: parseInt(country_id), Status: true });
      if (!country) {
        return res.status(400).json({
          success: false,
          message: 'Country not found'
        });
      }
    }

    if (state_id) {
      const state = await State.findOne({ state_id: parseInt(state_id), Status: true });
      if (!state) {
        return res.status(400).json({
          success: false,
          message: 'State not found'
        });
      }
    }

    if (city_id) {
      const city = await City.findOne({ city_id: parseInt(city_id), Status: true });
      if (!city) {
        return res.status(400).json({
          success: false,
          message: 'City not found'
        });
      }
    }

    // Validate user_type_id if provided
    if (user_type_id) {
      const userType = await User_type.findOne({ User_type_id: parseInt(user_type_id), Status: true });
      if (!userType) {
        return res.status(400).json({
          success: false,
          message: 'User type not found'
        });
      }
    }

    const updateData = {
      ...req.body,
      born_date: born_date ? new Date(born_date) : undefined,
      DOB: DOB ? new Date(DOB) : undefined,
      UpdatedBy: req.user?.user_id,
      UpdatedAt: new Date()
    };

    const updatedUser = await User.findOneAndUpdate(
      { User_id: parseInt(id) },
      updateData,
      { new: true, runValidators: true }
    );

    // Use the helper function to populate Number-based relations
    const userWithRelations = await populateUserRelations(updatedUser);

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: userWithRelations
    });

  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Delete user
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findOne({ User_id: id });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    await User.findOneAndDelete({ User_id: id });

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Soft delete user (update status to false)
const softDeleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findOne({ User_id: id });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const updatedUser = await User.findOneAndUpdate(
      { User_id: id },
      {
        Status: false,
        UpdatedBy: req.user?.user_id,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    // Use the helper function to populate Number-based relations
    const userWithRelations = await populateUserRelations(updatedUser);

    res.status(200).json({
      success: true,
      message: 'User deactivated successfully',
      data: userWithRelations
    });

  } catch (error) {
    console.error('Error deactivating user:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Update user mood
const updateUserMood = async (req, res) => {
  try {
    const { User_Moods_id } = req.body;
    const userId = req.user?.user_id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Validate User_Moods_id
    const userMood = await User_Moods.findOne({ 
      User_Moods_id: User_Moods_id, 
      Status: true 
    });
    if (!userMood) {
      return res.status(400).json({
        success: false,
        message: 'User mood not found'
      });
    }

    const updatedUser = await User.findOneAndUpdate(
      { User_id: userId },
      {
        User_Moods_id: Number(User_Moods_id),
        UpdatedBy: userId,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Use the helper function to populate Number-based relations
    const userWithRelations = await populateUserRelations(updatedUser);

    res.status(200).json({
      success: true,
      message: 'User mood updated successfully',
      data: userWithRelations
    });

  } catch (error) {
    console.error('Error updating user mood:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Logout user (invalidate token on client side)
const logout = async (req, res) => {
  try {
    // Note: JWT tokens are stateless, so we can't invalidate them server-side
    // The client should remove the token from storage
    // In a real application, you might want to implement a token blacklist
    
    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
      data: {
        message: 'Please remove the token from your client storage'
      }
    });

  } catch (error) {
    console.error('Error in logout:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Request account deletion (generate OTP)
const deleteAccountRequest = async (req, res) => {
  try {
    const userId = req.user?.user_id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Get user details
    const user = await User.findOne({ User_id: userId, Status: true });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get OTP type for account deletion (otp_type_id = 3)
    const otpType = await OtpType.findOne({ otp_type_id: 3, Status: true });
    if (!otpType) {
      return res.status(500).json({
        success: false,
        message: 'OTP type not configured for account deletion'
      });
    }

    // Generate 6 digit OTP
    const otpCode = generateOTP();

    // Set expiry time (10 minutes from now)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Deactivate any existing OTPs for this user and type
    await Otp.updateMany(
      { user_id: userId, otp_type: 3, Status: true },
      { Status: false, UpdatedAt: new Date() }
    );

    // Create new OTP record
    const deleteAccountOtp = new Otp({
      user_id: userId,
      mobile: user.mobile,
      otp_code: otpCode,
      otp_type: 3, // Account deletion OTP type
      expires_at: expiresAt,
      Status: true,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await deleteAccountOtp.save();

    // In a real application, you would send this OTP via SMS
    console.log(`Delete Account OTP for ${user.mobile}: ${otpCode}`);

    res.status(200).json({
      success: true,
      message: 'OTP sent for account deletion verification',
      data: {
        user_id: user.User_id,
        mobile: user.mobile,
        otp_id: deleteAccountOtp.otp_id,
        otp: otpCode, // Remove this in production
        expires_in: '10 minutes',
        message: 'Please verify the OTP to confirm account deletion request.'
      }
    });

  } catch (error) {
    console.error('Error requesting account deletion:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Verify OTP and submit account deletion request
const deleteAccountRequestVerify = async (req, res) => {
  try {
    const { mobile, otp_code, otp_id } = req.body;
    const userId = req.user?.user_id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    // Validate inputs
    if (!mobile || !otp_code) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number and OTP code are required'
      });
    }

    // Get user details
    const user = await User.findOne({ User_id: userId, mobile, Status: true });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Build query for OTP verification
    let query = {
      user_id: userId,
      otp_code,
      otp_type: 3, // Account deletion OTP type
      Status: true,
      is_verified: false
    };

    // Add otp_id to query if provided
    if (otp_id) {
      query.otp_id = otp_id;
    }

    // Find the OTP record
    const deleteAccountOtp = await Otp.findOne(query).sort({ CreateAt: -1 });

    if (!deleteAccountOtp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Check if OTP has expired
    if (new Date() > deleteAccountOtp.expires_at) {
      await Otp.findByIdAndUpdate(deleteAccountOtp._id, {
        Status: false,
        UpdatedAt: new Date()
      });

      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new OTP.'
      });
    }

    // Check if max attempts exceeded
    if (deleteAccountOtp.attempts >= deleteAccountOtp.max_attempts) {
      await Otp.findByIdAndUpdate(deleteAccountOtp._id, {
        Status: false,
        UpdatedAt: new Date()
      });

      return res.status(400).json({
        success: false,
        message: 'Maximum OTP attempts exceeded. Please request a new OTP.'
      });
    }

    // Increment attempts
    await Otp.findByIdAndUpdate(deleteAccountOtp._id, {
      attempts: deleteAccountOtp.attempts + 1,
      UpdatedAt: new Date()
    });

    // Verify OTP
    if (deleteAccountOtp.otp_code !== otp_code) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP code'
      });
    }

    // Mark OTP as verified
    await Otp.findByIdAndUpdate(deleteAccountOtp._id, {
      is_verified: true,
      verified_at: new Date(),
      UpdatedAt: new Date()
    });

    // Update user to set deleteRequest to true
    const updatedUser = await User.findOneAndUpdate(
      { User_id: userId },
      {
        deleteRequest: true,
        UpdatedBy: userId,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Account deletion request submitted successfully. Admin will review your request.',
      data: {
        user_id: updatedUser.User_id,
        name: updatedUser.name,
        mobile: updatedUser.mobile,
        email: updatedUser.email,
        deleteRequest: updatedUser.deleteRequest,
        message: 'Your account deletion request has been submitted and is pending admin approval.'
      }
    });

  } catch (error) {
    console.error('Error verifying account deletion OTP:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Get all delete account requests (Admin only)
const getDeleteAccountRequests = async (req, res) => {
  try {
    // Check if user is admin (assuming role_id 1 is admin)
    if (req.user?.role_id !== 1) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    // Get all users with deleteRequest = true
    const deleteRequests = await User.find({ 
      deleteRequest: true,
      Status: true 
    }).select('User_id name email mobile deleteRequest CreateAt UpdatedAt');

    res.status(200).json({
      success: true,
      message: 'Delete account requests retrieved successfully',
      count: deleteRequests.length,
      data: deleteRequests
    });

  } catch (error) {
    console.error('Error getting delete account requests:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Approve account deletion request (Admin only)
const approveDeleteAccountRequest = async (req, res) => {
  try {
    const { user_id } = req.params;
    const adminId = req.user?.user_id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: 'Admin not authenticated'
      });
    }

    // Check if user is admin (assuming role_id 1 is admin)
    if (req.user?.role_id !== 1) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    // Find user with delete request
    const user = await User.findOne({ 
      User_id: user_id, 
      deleteRequest: true,
      Status: true 
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found or no deletion request pending'
      });
    }

    // Approve deletion: set login_permissions = false, Status = false
    const updatedUser = await User.findOneAndUpdate(
      { User_id: user_id },
      {
        login_permissions: false,
        Status: false,
        deleteRequest: false, // Reset the request flag
        UpdatedBy: adminId,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Account deletion request approved successfully',
      data: {
        user_id: updatedUser.User_id,
        name: updatedUser.name,
        email: updatedUser.email,
        mobile: updatedUser.mobile,
        login_permissions: updatedUser.login_permissions,
        Status: updatedUser.Status,
        deleteRequest: updatedUser.deleteRequest,
        message: 'User account has been deactivated and login access has been revoked.'
      }
    });

  } catch (error) {
    console.error('Error approving delete account request:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Reject account deletion request (Admin only)
const rejectDeleteAccountRequest = async (req, res) => {
  try {
    const { user_id } = req.params;
    const adminId = req.user?.user_id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: 'Admin not authenticated'
      });
    }

    // Check if user is admin (assuming role_id 1 is admin)
    if (req.user?.role_id !== 1) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    // Find user with delete request
    const user = await User.findOne({ 
      User_id: user_id, 
      deleteRequest: true,
      Status: true 
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found or no deletion request pending'
      });
    }

    // Reject deletion: reset deleteRequest to false
    const updatedUser = await User.findOneAndUpdate(
      { User_id: user_id },
      {
        deleteRequest: false,
        UpdatedBy: adminId,
        UpdatedAt: new Date()
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Account deletion request rejected successfully',
      data: {
        user_id: updatedUser.User_id,
        name: updatedUser.name,
        email: updatedUser.email,
        mobile: updatedUser.mobile,
        deleteRequest: updatedUser.deleteRequest,
        message: 'User account deletion request has been rejected. User can continue using the account.'
      }
    });

  } catch (error) {
    console.error('Error rejecting delete account request:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserMood,
  deleteUser,
  softDeleteUser,
  logout,
  deleteAccountRequest,
  deleteAccountRequestVerify,
  getDeleteAccountRequests,
  approveDeleteAccountRequest,
  rejectDeleteAccountRequest
};
