const { body, validationResult } = require('express-validator');

// Validation rules for creating an offer type
const validateCreateOfferType = [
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
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),
];

// Validation rules for updating an offer type
const validateUpdateOfferType = [
  body('id')
    .notEmpty()
    .withMessage('Offer type ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid offer type ID'),
  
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
  validateCreateOfferType,
  validateUpdateOfferType,
  handleValidationErrors
};
