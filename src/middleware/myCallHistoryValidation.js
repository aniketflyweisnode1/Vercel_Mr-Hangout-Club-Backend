const { body, validationResult } = require('express-validator');

// Validation rules for creating call history
const validateCreateMyCallHistory = [
  body('Emozi')
    .trim()
    .notEmpty()
    .withMessage('Emoji is required')
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji must be between 1 and 10 characters'),
  
  body('Images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  
  body('Images.*')
    .optional()
    .isString()
    .withMessage('Each image must be a string'),
  
  body('Call_with_user_id')
    .notEmpty()
    .withMessage('Call with user ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid call with user ID'),
  
  body('Cost_Coins')
    .notEmpty()
    .withMessage('Cost coins is required')
    .isFloat({ min: 0 })
    .withMessage('Cost coins must be a positive number'),
  
  body('DurationTime')
    .notEmpty()
    .withMessage('Duration time is required')
    .isFloat({ min: 0 })
    .withMessage('Duration time must be a positive number'),
  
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
];

// Validation rules for updating call history
const validateUpdateMyCallHistory = [
  body('MyCallHistory_id')
    .notEmpty()
    .withMessage('Call history ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid call history ID'),
  
  body('Emozi')
    .optional()
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji must be between 1 and 10 characters'),
  
  body('Images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  
  body('Images.*')
    .optional()
    .isString()
    .withMessage('Each image must be a string'),
  
  body('Call_with_user_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid call with user ID'),
  
  body('Cost_Coins')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Cost coins must be a positive number'),
  
  body('DurationTime')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Duration time must be a positive number'),
  
  body('Description')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Description must be between 5 and 500 characters'),
  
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
  validateCreateMyCallHistory,
  validateUpdateMyCallHistory,
  handleValidationErrors
};
