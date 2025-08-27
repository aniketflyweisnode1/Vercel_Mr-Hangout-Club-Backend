const { body, validationResult } = require('express-validator');

// Validation rules for creating an OTP
const validateCreateOtp = [
  body('mobile')
    .trim()
    .isLength({ min: 9, max: 10 })
    .withMessage('Please provide a valid mobile number'),
  
  body('otp_type')
    .isInt({ min: 1 })
    .withMessage('Please provide a valid OTP type ID (must be a positive integer)'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),
];

// Validation rules for updating an OTP
const validateUpdateOtp = [
  body('id')
    .isInt({ min: 1 })
    .withMessage('Please provide a valid OTP ID (must be a positive integer)'),
  
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  
  body('otp_type')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Please provide a valid OTP type ID (must be a positive integer)'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),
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
  validateCreateOtp,
  validateUpdateOtp,
  handleValidationErrors
};
