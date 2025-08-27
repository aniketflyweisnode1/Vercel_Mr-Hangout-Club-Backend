const { body } = require('express-validator');
const { validationResult } = require('express-validator');

// Validation rules for creating a city
const validateCreateCity = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('City name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('City name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('City name can only contain letters and spaces'),
  body('state_id')
    .notEmpty()
    .withMessage('State ID is required')
    .isNumeric()
    .withMessage('State ID must be a valid number')
];

// Validation rules for updating a city
const validateUpdateCity = [
  body('id')
    .notEmpty()
    .withMessage('City ID is required')
    .isNumeric()
    .withMessage('City ID must be a valid number'),
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('City name cannot be empty')
    .isLength({ min: 2, max: 50 })
    .withMessage('City name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('City name can only contain letters and spaces'),
  body('state_id')
    .optional()
    .isNumeric()
    .withMessage('State ID must be a valid number')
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
  validateCreateCity,
  validateUpdateCity,
  handleValidationErrors
};
