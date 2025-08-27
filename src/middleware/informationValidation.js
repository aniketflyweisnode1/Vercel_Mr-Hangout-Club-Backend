const { body, validationResult } = require('express-validator');

// Validation rules for creating information
const validateCreateInformation = [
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
  
  body('Heading')
    .trim()
    .notEmpty()
    .withMessage('Heading is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Heading must be between 5 and 200 characters'),
  
  body('SubHeading')
    .trim()
    .notEmpty()
    .withMessage('SubHeading is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('SubHeading must be between 5 and 200 characters'),
  
  body('Description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),
  
  body('expiryDate')
    .notEmpty()
    .withMessage('Expiry date is required')
    .isISO8601()
    .withMessage('Expiry date must be a valid date')
    .custom((value) => {
      const expiryDate = new Date(value);
      const now = new Date();
      return expiryDate > now;
    })
    .withMessage('Expiry date must be in the future'),
];

// Validation rules for updating information
const validateUpdateInformation = [
  body('Information_id')
    .notEmpty()
    .withMessage('Information ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid Information ID'),
  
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
  
  body('Heading')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Heading must be between 5 and 200 characters'),
  
  body('SubHeading')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('SubHeading must be between 5 and 200 characters'),
  
  body('Description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10 and 1000 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),
  
  body('expiryDate')
    .optional()
    .isISO8601()
    .withMessage('Expiry date must be a valid date')
    .custom((value) => {
      const expiryDate = new Date(value);
      const now = new Date();
      return expiryDate > now;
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
  validateCreateInformation,
  validateUpdateInformation,
  handleValidationErrors
};
