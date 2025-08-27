const { body, validationResult } = require('express-validator');

// Validation rules for creating a file upload
const validateCreateFileUpload = [
  body('Name')
    .trim()
    .notEmpty()
    .withMessage('File name is required')
    .isLength({ max: 255 })
    .withMessage('File name must not exceed 255 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value')
];

// Validation rules for updating a file upload
const validateUpdateFileUpload = [
  body('id')
    .notEmpty()
    .withMessage('File ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid file ID'),
  
  body('Name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('File name cannot be empty')
    .isLength({ max: 255 })
    .withMessage('File name must not exceed 255 characters'),
  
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
  validateCreateFileUpload,
  validateUpdateFileUpload,
  handleValidationErrors
};
