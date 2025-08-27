const { body, validationResult } = require('express-validator');

// Validation rules for creating gift
const createGiftValidation = [
  body('Gift_type_id')
    .notEmpty()
    .withMessage('Gift_type_id is required')
    .isNumeric()
    .withMessage('Gift_type_id must be a number'),
  
  body('Emozi')
    .notEmpty()
    .withMessage('Emozi is required')
    .isString()
    .withMessage('Emozi must be a string')
    .trim(),
  
  body('Name')
    .notEmpty()
    .withMessage('Name is required')
    .isString()
    .withMessage('Name must be a string')
    .trim(),
  
  body('Price')
    .notEmpty()
    .withMessage('Price is required')
    .isNumeric()
    .withMessage('Price must be a number')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  
  body('Description')
    .notEmpty()
    .withMessage('Description is required')
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Description must be between 1 and 1000 characters')
];

// Validation rules for updating gift
const updateGiftValidation = [
  body('Gift_id')
    .notEmpty()
    .withMessage('Gift_id is required')
    .isNumeric()
    .withMessage('Gift_id must be a number'),
  
  body('Gift_type_id')
    .optional()
    .isNumeric()
    .withMessage('Gift_type_id must be a number'),
  
  body('Emozi')
    .optional()
    .isString()
    .withMessage('Emozi must be a string')
    .trim(),
  
  body('Name')
    .optional()
    .isString()
    .withMessage('Name must be a string')
    .trim(),
  
  body('Price')
    .optional()
    .isNumeric()
    .withMessage('Price must be a number')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  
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
  createGiftValidation,
  updateGiftValidation,
  handleValidationErrors
};
