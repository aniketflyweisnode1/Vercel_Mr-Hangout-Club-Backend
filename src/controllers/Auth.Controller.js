const User = require('../models/User.Model');
const Otp = require('../models/Otp.Model');
const OtpType = require('../models/OtpType.Model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Generate 6 digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    {
      user_id: user.User_id,
      mobile: user.mobile,
      email: user.email,
      role_id: user.role_id
    },
    'your-super-secret-jwt-key-change-this-in-production',
    { expiresIn: '7d' }
  );
};

// Login with OTP generation
const loginWithOtp = async (req, res) => {
  try {
    const { mobile } = req.body;

    // Validate mobile number
    if (!mobile || mobile.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid mobile number'
      });
    }

    // Find user by mobile
    const user = await User.findOne({ mobile, Status: true });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found with this mobile number'
      });
    }

    // Check login permissions
    if (!user.login_permissions) {
      return res.status(403).json({
        success: false,
        message: 'Login access has been disabled for this account. Please contact support.'
      });
    }

    // Get OTP type for login (assuming otp_type_id = 1 for login)
    const otpType = await OtpType.findOne({ otp_type_id: 1, Status: true });
    if (!otpType) {
      return res.status(500).json({
        success: false,
        message: 'OTP type not configured'
      });
    }

    // Generate 6 digit OTP
    const otpCode = generateOTP();

    // Set expiry time (10 minutes from now)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Deactivate any existing OTPs for this user
    await Otp.updateMany(
      { user_id: user.User_id, mobile, Status: true },
      { Status: false, UpdatedAt: new Date() }
    );

    // Create new OTP record
    const loginOtp = new Otp({
      user_id: user.User_id,
      mobile,
      otp_code: otpCode,
      otp_type: otpType.otp_type_id,
      expires_at: expiresAt,
      Status: true,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await loginOtp.save();

    // In a real application, you would send this OTP via SMS
    // For development, we'll return it in the response
    console.log(`OTP for ${mobile}: ${otpCode}`);

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully',
      data: {
        user: {
          user_id: user.User_id,
          name: user.name,
          mobile: user.mobile,
          email: user.email,
          role_id: user.role_id
        },
        otp_id: loginOtp.otp_id,
        otp: otpCode, // Remove this in production
        expires_in: '10 minutes'
      }
    });

  } catch (error) {
    console.error('Error in login with OTP:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Verify OTP and generate JWT token
const verifyOtp = async (req, res) => {
  try {
    const { mobile, otp_code, otp_id } = req.body;

    // Validate inputs
    if (!mobile || !otp_code) {
      return res.status(400).json({
        success: false,
        message: 'Mobile number and OTP code are required'
      });
    }

    // Build query based on whether otp_id is provided
    const userdt = await User.findOne({ mobile, Status: true });
    let query = {
      user_id: userdt.User_id,
      otp_code,
      Status: true,
      is_verified: false,
      otp_id: otp_id
    };


 
    const loginOtp = await Otp.findOne(query).sort({ CreateAt: -1 });

    if (!loginOtp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Check if max attempts exceeded
    if (loginOtp.attempts >= loginOtp.max_attempts) {
      await Otp.findByIdAndUpdate(loginOtp._id, {
        Status: false,
        UpdatedAt: new Date()
      });

      return res.status(400).json({
        success: false,
        message: 'Maximum OTP attempts exceeded. Please request a new OTP.'
      });
    }

    // Increment attempts
    await Otp.findByIdAndUpdate(loginOtp._id, {
      attempts: loginOtp.attempts + 1,
      UpdatedAt: new Date()
    });

    // Verify OTP
    if (loginOtp.otp_code !== otp_code) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP code'
      });
    }

    // Mark OTP as verified
    await Otp.findByIdAndUpdate(loginOtp._id, {
      is_verified: true,
      verified_at: new Date(),
      UpdatedAt: new Date()
    });

    // Get user details
    const user = await User.findOne({ User_id: loginOtp.user_id, Status: true });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check login permissions
    if (!user.login_permissions) {
      return res.status(403).json({
        success: false,
        message: 'Login access has been disabled for this account. Please contact support.'
      });
    }

    // Generate JWT token
    const token = generateToken(user);

    res.status(200).json({
      success: true,
      message: 'OTP verified successfully',
      data: {
        user: {
          user_id: user.User_id,
          name: user.name,
          mobile: user.mobile,
          email: user.email,
          role_id: user.role_id,
          address: user.address,
          city_id: user.city_id,
          state_id: user.state_id,
          country_id: user.country_id,
          user_pic: user.user_pic
        },
        token,
        token_type: 'Bearer',
        expires_in: '7 days'
      }
    });

  } catch (error) {
    console.error('Error in OTP verification:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

// Resend OTP
const resendOtp = async (req, res) => {
  try {
    const { mobile } = req.body;

    // Validate mobile number
    if (!mobile || mobile.length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid mobile number'
      });
    }

    // Find user by mobile
    const user = await User.findOne({ mobile, Status: true });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found with this mobile number'
      });
    }

    // Check login permissions
    if (!user.login_permissions) {
      return res.status(403).json({
        success: false,
        message: 'Login access has been disabled for this account. Please contact support.'
      });
    }

    // Get OTP type for login
    const otpType = await OtpType.findOne({ otp_type_id: 1, Status: true });
    if (!otpType) {
      return res.status(500).json({
        success: false,
        message: 'OTP type not configured'
      });
    }

    // Generate new 6 digit OTP
    const otpCode = generateOTP();

    // Set expiry time (10 minutes from now)
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    // Deactivate any existing OTPs for this user
    await Otp.updateMany(
      { user_id: user.User_id, mobile, Status: true },
      { Status: false, UpdatedAt: new Date() }
    );

    // Create new OTP record
    const loginOtp = new Otp({
      user_id: user.User_id,
      mobile,
      otp_code: otpCode,
      otp_type: otpType.otp_type_id,
      expires_at: expiresAt,
      Status: true,
      CreateAt: new Date(),
      UpdatedAt: new Date()
    });

    await loginOtp.save();

    // In a real application, you would send this OTP via SMS
    console.log(`New OTP for ${mobile}: ${otpCode}`);

    res.status(200).json({
      success: true,
      message: 'OTP resent successfully',
      data: {
        otp: otpCode, // Remove this in production
        expires_in: '10 minutes'
      }
    });

  } catch (error) {
    console.error('Error in resend OTP:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

module.exports = {
  loginWithOtp,
  verifyOtp,
  resendOtp
};
