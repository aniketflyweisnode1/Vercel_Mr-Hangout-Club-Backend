const { body, validationResult } = require('express-validator');

// Validation rules for creating streak
const validateCreateStreak = [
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
  
  body('SteakDay')
    .notEmpty()
    .withMessage('Streak day is required')
    .isInt({ min: 1 })
    .withMessage('Streak day must be a positive integer'),
  
  body('Heading')
    .trim()
    .notEmpty()
    .withMessage('Heading is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Heading must be between 5 and 200 characters'),
  
  body('Days')
    .notEmpty()
    .withMessage('Days is required')
    .isIn(['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'])
    .withMessage('Days must be one of: Su, Mo, Tu, We, Th, Fr, Sa'),
  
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

// Validation rules for updating streak
const validateUpdateStreak = [
  body('Streak_id')
    .notEmpty()
    .withMessage('Streak ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid streak ID'),
  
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
  
  body('SteakDay')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Streak day must be a positive integer'),
  
  body('Heading')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Heading must be between 5 and 200 characters'),
  
  body('Days')
    .optional()
    .isIn(['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'])
    .withMessage('Days must be one of: Su, Mo, Tu, We, Th, Fr, Sa'),
  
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
  validateCreateStreak,
  validateUpdateStreak,
  handleValidationErrors
};
