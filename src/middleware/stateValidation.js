const { body } = require('express-validator');
const { validationResult } = require('express-validator');

// Validation rules for creating a state
const validateCreateState = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('State name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('State name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('State name can only contain letters and spaces'),
  body('country_id')
    .notEmpty()
    .withMessage('Country ID is required')
    .isNumeric()
    .withMessage('Country ID must be a valid number')
];

// Validation rules for updating a state
const validateUpdateState = [
  body('id')
    .notEmpty()
    .withMessage('State ID is required')
    .isNumeric()
    .withMessage('State ID must be a valid number'),
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('State name cannot be empty')
    .isLength({ min: 2, max: 50 })
    .withMessage('State name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('State name can only contain letters and spaces'),
  body('country_id')
    .optional()
    .isNumeric()
    .withMessage('Country ID must be a valid number')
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
  validateCreateState,
  validateUpdateState,
  handleValidationErrors
};
