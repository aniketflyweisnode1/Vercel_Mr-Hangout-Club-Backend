const { body, validationResult } = require('express-validator');

// Validation rules for creating an amount type
const validateCreateAmountType = [
  body('AmountType')
    .trim()
    .notEmpty()
    .withMessage('Amount type is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Amount type must be between 2 and 100 characters'),
  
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

// Validation rules for updating an amount type
const validateUpdateAmountType = [
  body('id')
    .notEmpty()
    .withMessage('Amount type ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid amount type ID'),
  
  body('AmountType')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Amount type cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Amount type must be between 2 and 100 characters'),
  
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
  validateCreateAmountType,
  validateUpdateAmountType,
  handleValidationErrors
};
