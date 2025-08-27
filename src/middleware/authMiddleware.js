const jwt = require('jsonwebtoken');
const User = require('../models/User.Model');

// Middleware to verify JWT token
const auth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required'
      });
    }

    // Verify token
    const decoded = jwt.verify('your-super-secret-jwt-key-change-this-in-production');
    
    // Check if user still exists and is active
    const user = await User.findOne({ 
      User_id: decoded.user_id, 
      Status: true 
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User not found or inactive'
      });
    }

    // Check login permissions
    if (!user.login_permissions) {
      return res.status(403).json({
        success: false,
        message: 'Login access has been disabled for this account. Please contact support.'
      });
    }

    // Add user info to request
    req.user = {
      user_id: user.User_id,
      mobile: user.mobile,
      email: user.email,
      role_id: user.role_id,
      name: user.name
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token'
      });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired'
      });
    } else {
      console.error('Auth middleware error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
};

// Optional authentication middleware (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, 'your-super-secret-jwt-key-change-this-in-production');
      
      const user = await User.findOne({ 
        User_id: decoded.user_id, 
        Status: true 
      });

      if (user) {
        req.user = {
          user_id: user.User_id,
          mobile: user.mobile,
          email: user.email,
          role_id: user.role_id,
          name: user.name
        };
      }
    }

    next();
  } catch (error) {
    // Continue without authentication if token is invalid
    next();
  }
};

module.exports = {
  auth,
  optionalAuth
};
