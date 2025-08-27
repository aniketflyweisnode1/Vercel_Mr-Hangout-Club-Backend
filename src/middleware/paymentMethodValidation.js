const { body, validationResult } = require('express-validator');

// Validation rules for creating a payment method
const validateCreatePaymentMethod = [
  body('Payment_Method')
    .trim()
    .notEmpty()
    .withMessage('Payment method is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Payment method must be between 2 and 100 characters'),
  
  body('Description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value')
];

// Validation rules for updating a payment method
const validateUpdatePaymentMethod = [
  body('id')
    .notEmpty()
    .withMessage('Payment method ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid payment method ID'),
  
  body('Payment_Method')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Payment method cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Payment method must be between 2 and 100 characters'),
  
  body('Description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty')
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value')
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
  validateCreatePaymentMethod,
  validateUpdatePaymentMethod,
  handleValidationErrors
};
