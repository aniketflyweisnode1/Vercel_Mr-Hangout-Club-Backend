const { body, validationResult } = require('express-validator');

// Validation rules for creating daily astro boost map user
const validateCreateDailyAstroBoostMapUser = [
  body('Daily_Astro_boost_id')
    .notEmpty()
    .withMessage('Daily astro boost ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid daily astro boost ID'),
  
  body('user_id')
    .notEmpty()
    .withMessage('User ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
  body('Heading')
    .trim()
    .notEmpty()
    .withMessage('Heading is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Heading must be between 2 and 200 characters'),
  
  body('SubHeading')
    .trim()
    .notEmpty()
    .withMessage('Sub heading is required')
    .isLength({ min: 2, max: 300 })
    .withMessage('Sub heading must be between 2 and 300 characters'),
  
  body('image')
    .trim()
    .notEmpty()
    .withMessage('Image is required')
    .isLength({ max: 500 })
    .withMessage('Image must not exceed 500 characters'),
  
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
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value')
];

// Validation rules for updating daily astro boost map user
const validateUpdateDailyAstroBoostMapUser = [
  body('id')
    .notEmpty()
    .withMessage('Daily astro boost map user ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid daily astro boost map user ID'),
  
  body('Daily_Astro_boost_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid daily astro boost ID'),
  
  body('user_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
  body('Heading')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Heading cannot be empty')
    .isLength({ min: 2, max: 200 })
    .withMessage('Heading must be between 2 and 200 characters'),
  
  body('SubHeading')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Sub heading cannot be empty')
    .isLength({ min: 2, max: 300 })
    .withMessage('Sub heading must be between 2 and 300 characters'),
  
  body('image')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Image cannot be empty')
    .isLength({ max: 500 })
    .withMessage('Image must not exceed 500 characters'),
  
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
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  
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
  validateCreateDailyAstroBoostMapUser,
  validateUpdateDailyAstroBoostMapUser,
  handleValidationErrors
};
