const { body, validationResult } = require('express-validator');

// Validation rules for creating an advice type
const validateCreateAdviceType = [
  body('Advice_type')
    .trim()
    .notEmpty()
    .withMessage('Advice type is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Advice type must be between 2 and 100 characters'),
  
  body('emozi')
    .trim()
    .notEmpty()
    .withMessage('Emoji is required')
    .isLength({ max: 10 })
    .withMessage('Emoji must not exceed 10 characters'),
  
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

// Validation rules for updating an advice type
const validateUpdateAdviceType = [
  body('id')
    .notEmpty()
    .withMessage('Advice type ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid advice type ID'),
  
  body('Advice_type')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Advice type cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Advice type must be between 2 and 100 characters'),
  
  body('emozi')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Emoji cannot be empty')
    .isLength({ max: 10 })
    .withMessage('Emoji must not exceed 10 characters'),
  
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
  validateCreateAdviceType,
  validateUpdateAdviceType,
  handleValidationErrors
};
