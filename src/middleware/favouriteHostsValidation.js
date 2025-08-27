const { body } = require('express-validator');
const { validationResult } = require('express-validator');

// Validation rules for creating a favourite host
const validateCreateFavouriteHost = [
  body('Host_id')
    .notEmpty()
    .withMessage('Host ID is required')
    .isNumeric()
    .withMessage('Host ID must be a valid number')
    .isInt({ min: 1 })
    .withMessage('Host ID must be a positive integer'),
  body('user_id')
    .notEmpty()
    .withMessage('User ID is required')
    .isNumeric()
    .withMessage('User ID must be a valid number')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),
  body('TotalCalls')
    .optional()
    .isNumeric()
    .withMessage('Total calls must be a valid number')
    .isInt({ min: 0 })
    .withMessage('Total calls must be a non-negative integer')
];

// Validation rules for updating a favourite host
const validateUpdateFavouriteHost = [
  body('id')
    .notEmpty()
    .withMessage('Favourite host ID is required')
    .isNumeric()
    .withMessage('Favourite host ID must be a valid number'),
  body('Host_id')
    .optional()
    .isNumeric()
    .withMessage('Host ID must be a valid number')
    .isInt({ min: 1 })
    .withMessage('Host ID must be a positive integer'),
  body('user_id')
    .optional()
    .isNumeric()
    .withMessage('User ID must be a valid number')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),
  body('TotalCalls')
    .optional()
    .isNumeric()
    .withMessage('Total calls must be a valid number')
    .isInt({ min: 0 })
    .withMessage('Total calls must be a non-negative integer')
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
  validateCreateFavouriteHost,
  validateUpdateFavouriteHost,
  handleValidationErrors
};
