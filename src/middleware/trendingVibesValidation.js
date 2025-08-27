const { body, validationResult } = require('express-validator');

// Validation rules for creating a trending vibe
const validateCreateTrendingVibe = [
  body('emozi')
    .trim()
    .notEmpty()
    .withMessage('Emoji is required')
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji must be between 1 and 10 characters'),
  
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  
  body('Description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 5, max: 500 })
    .withMessage('Description must be between 5 and 500 characters'),
  
  body('Short_name')
    .trim()
    .notEmpty()
    .withMessage('Short name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Short name must be between 2 and 50 characters'),
  
  body('emozi_two')
    .trim()
    .notEmpty()
    .withMessage('Emoji two is required')
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji two must be between 1 and 10 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),
];

// Validation rules for updating a trending vibe
const validateUpdateTrendingVibe = [
  body('id')
    .notEmpty()
    .withMessage('Trending vibe ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid trending vibe ID'),
  
  body('emozi')
    .optional()
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji must be between 1 and 10 characters'),
  
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  
  body('Description')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Description must be between 5 and 500 characters'),
  
  body('Short_name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Short name must be between 2 and 50 characters'),
  
  body('emozi_two')
    .optional()
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji two must be between 1 and 10 characters'),
  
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
  validateCreateTrendingVibe,
  validateUpdateTrendingVibe,
  handleValidationErrors
};
