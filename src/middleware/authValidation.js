const { body, validationResult } = require('express-validator');

// Validation rules for login with OTP
const validateLoginOtp = [
  body('mobile')
    .trim()
    .matches(/^[0-9]{10,15}$/)
    .withMessage('Mobile number must be between 10-15 digits')
];

// Validation rules for OTP verification
const validateOtpVerification = [
  body('mobile')
    .trim()
    .matches(/^[0-9]{10,15}$/)
    .withMessage('Mobile number must be between 10-15 digits'),
  
  body('otp_code')
    .trim()
    .isLength({ min: 6, max: 6 })
    .matches(/^[0-9]{6}$/)
    .withMessage('OTP code must be exactly 6 digits'),
  
  body('otp_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid OTP ID')
];

// Validation rules for resend OTP
const validateResendOtp = [
  body('mobile')
    .trim()
    .matches(/^[0-9]{10,15}$/)
    .withMessage('Mobile number must be between 10-15 digits')
];

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg
      }))
    });
  }
  next();
};

module.exports = {
  validateLoginOtp,
  validateOtpVerification,
  validateResendOtp,
  handleValidationErrors
};
