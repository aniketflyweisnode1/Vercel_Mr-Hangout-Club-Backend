const { body } = require('express-validator');
const { validationResult } = require('express-validator');

// Validation rules for creating a country
const validateCreateCountry = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Country name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Country name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Country name can only contain letters and spaces')
];

// Validation rules for updating a country
const validateUpdateCountry = [
  body('id')
    .notEmpty()
    .withMessage('Country ID is required')
    .isNumeric()
    .withMessage('Country ID must be a valid number'),
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Country name cannot be empty')
    .isLength({ min: 2, max: 50 })
    .withMessage('Country name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Country name can only contain letters and spaces')
];

// Handle validation errors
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
  validateCreateCountry,
  validateUpdateCountry,
  handleValidationErrors
};
