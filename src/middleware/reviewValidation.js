const { body, validationResult } = require('express-validator');

// Validation rules for creating review
const createReviewValidation = [
  body('Emozi')
    .notEmpty()
    .withMessage('Emozi is required')
    .isString()
    .withMessage('Emozi must be a string')
    .trim(),
  
  body('Review_type_id')
    .notEmpty()
    .withMessage('Review_type_id is required')
    .isNumeric()
    .withMessage('Review_type_id must be a number'),
  
  body('ReviewFor_id')
    .notEmpty()
    .withMessage('ReviewFor_id is required')
    .isNumeric()
    .withMessage('ReviewFor_id must be a number'),
  
  body('Description')
    .notEmpty()
    .withMessage('Description is required')
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Description must be between 1 and 1000 characters')
];

// Validation rules for updating review
const updateReviewValidation = [
  body('Review_id')
    .notEmpty()
    .withMessage('Review_id is required')
    .isNumeric()
    .withMessage('Review_id must be a number'),
  
  body('Emozi')
    .optional()
    .isString()
    .withMessage('Emozi must be a string')
    .trim(),
  
  body('Review_type_id')
    .optional()
    .isNumeric()
    .withMessage('Review_type_id must be a number'),
  
  body('ReviewFor_id')
    .optional()
    .isNumeric()
    .withMessage('ReviewFor_id must be a number'),
  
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
  createReviewValidation,
  updateReviewValidation,
  handleValidationErrors
};
