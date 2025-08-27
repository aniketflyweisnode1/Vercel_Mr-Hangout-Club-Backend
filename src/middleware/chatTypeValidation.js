const { body, validationResult } = require('express-validator');

// Validation rules for creating a chat type
const validateCreateChatType = [
  body('Chat_Type')
    .trim()
    .notEmpty()
    .withMessage('Chat type is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Chat type must be between 2 and 100 characters'),
  
  body('Chat_Type_emozi')
    .trim()
    .notEmpty()
    .withMessage('Chat type emoji is required')
    .isLength({ max: 10 })
    .withMessage('Chat type emoji must not exceed 10 characters'),
  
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

// Validation rules for updating a chat type
const validateUpdateChatType = [
  body('id')
    .notEmpty()
    .withMessage('Chat type ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid chat type ID'),
  
  body('Chat_Type')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Chat type cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Chat type must be between 2 and 100 characters'),
  
  body('Chat_Type_emozi')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Chat type emoji cannot be empty')
    .isLength({ max: 10 })
    .withMessage('Chat type emoji must not exceed 10 characters'),
  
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
  validateCreateChatType,
  validateUpdateChatType,
  handleValidationErrors
};
