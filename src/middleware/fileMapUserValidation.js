const { body, validationResult } = require('express-validator');

// Validation rules for creating a file map user
const validateCreateFileMapUser = [
  body('file_id')
    .notEmpty()
    .withMessage('File ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid file ID'),
  
  body('user_id')
    .notEmpty()
    .withMessage('User ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value')
];

// Validation rules for updating a file map user
const validateUpdateFileMapUser = [
  body('id')
    .notEmpty()
    .withMessage('File map user ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid file map user ID'),
  
  body('file_id')
    .optional()
    .notEmpty()
    .withMessage('File ID cannot be empty')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid file ID'),
  
  body('user_id')
    .optional()
    .notEmpty()
    .withMessage('User ID cannot be empty')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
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
  validateCreateFileMapUser,
  validateUpdateFileMapUser,
  handleValidationErrors
};
