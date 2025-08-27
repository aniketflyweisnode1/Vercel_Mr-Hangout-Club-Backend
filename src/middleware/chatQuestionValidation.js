const { body, validationResult } = require('express-validator');

// Validation rules for creating a chat question
const validateCreateChatQuestion = [
  body('emozi')
    .trim()
    .notEmpty()
    .withMessage('Emoji is required')
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji must be between 1 and 10 characters'),
  
  body('Question_text')
    .trim()
    .notEmpty()
    .withMessage('Question text is required')
    .isLength({ min: 5, max: 500 })
    .withMessage('Question text must be between 5 and 500 characters'),
  
  body('Description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 5, max: 500 })
    .withMessage('Description must be between 5 and 500 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),

  body('expiryDate')
    .notEmpty()
    .withMessage('Expiry date is required')
    .isISO8601()
    .withMessage('Please provide a valid date format (YYYY-MM-DD)')
    .custom((value) => {
      const expiryDate = new Date(value);
      const currentDate = new Date();
      return expiryDate > currentDate;
    })
    .withMessage('Expiry date must be in the future'),
];

// Validation rules for updating a chat question
const validateUpdateChatQuestion = [
  body('id')
    .notEmpty()
    .withMessage('Question ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid question ID'),
  
  body('emozi')
    .optional()
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji must be between 1 and 10 characters'),
  
  body('Question_text')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Question text must be between 5 and 500 characters'),
  
  body('Description')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Description must be between 5 and 500 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),

  body('expiryDate')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date format (YYYY-MM-DD)')
    .custom((value) => {
      if (!value) return true;
      const expiryDate = new Date(value);
      const currentDate = new Date();
      return expiryDate > currentDate;
    })
    .withMessage('Expiry date must be in the future'),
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
  validateCreateChatQuestion,
  validateUpdateChatQuestion,
  handleValidationErrors
};
