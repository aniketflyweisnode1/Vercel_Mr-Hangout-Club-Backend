const { body, validationResult } = require('express-validator');

// Validation rules for creating a background color
const validateCreateBackgroundColor = [
  body('Color_name')
    .trim()
    .notEmpty()
    .withMessage('Color name is required')
    .isLength({ max: 100 })
    .withMessage('Color name must not exceed 100 characters'),
  
  body('Color_Code')
    .trim()
    .notEmpty()
    .withMessage('Color code is required')
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Color code must be a valid hex color (e.g., #FF0000 or #F00)'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value')
];

// Validation rules for updating a background color
const validateUpdateBackgroundColor = [
  body('id')
    .notEmpty()
    .withMessage('Background color ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid background color ID'),
  
  body('Color_name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Color name cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Color name must not exceed 100 characters'),
  
  body('Color_Code')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Color code cannot be empty')
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Color code must be a valid hex color (e.g., #FF0000 or #F00)'),
  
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
  validateCreateBackgroundColor,
  validateUpdateBackgroundColor,
  handleValidationErrors
};
