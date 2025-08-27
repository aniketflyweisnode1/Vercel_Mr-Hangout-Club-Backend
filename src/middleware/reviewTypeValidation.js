const { body, validationResult } = require('express-validator');

// Validation rules for creating review type
const createReviewTypeValidation = [
  body('emozi')
    .notEmpty()
    .withMessage('Emozi is required')
    .isString()
    .withMessage('Emozi must be a string')
    .trim(),
  
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array')
    .custom((value) => {
      if (value && !Array.isArray(value)) {
        throw new Error('Images must be an array');
      }
      if (value && value.some(img => typeof img !== 'string')) {
        throw new Error('All images must be strings');
      }
      return true;
    }),
  
  body('type')
    .notEmpty()
    .withMessage('Type is required')
    .isString()
    .withMessage('Type must be a string')
    .trim(),
  
  body('Description')
    .notEmpty()
    .withMessage('Description is required')
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Description must be between 1 and 1000 characters'),
  

];

// Validation rules for updating review type
const updateReviewTypeValidation = [
  body('Review_type_id')
    .notEmpty()
    .withMessage('Review_type_id is required')
    .isNumeric()
    .withMessage('Review_type_id must be a number'),
  
  body('emozi')
    .optional()
    .isString()
    .withMessage('Emozi must be a string')
    .trim(),
  
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array')
    .custom((value) => {
      if (value && !Array.isArray(value)) {
        throw new Error('Images must be an array');
      }
      if (value && value.some(img => typeof img !== 'string')) {
        throw new Error('All images must be strings');
      }
      return true;
    }),
  
  body('type')
    .optional()
    .isString()
    .withMessage('Type must be a string')
    .trim(),
  
  body('Description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Description must be between 1 and 1000 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean')
];

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg
      }))
    });
  }
  next();
};

module.exports = {
  createReviewTypeValidation,
  updateReviewTypeValidation,
  handleValidationErrors
};
