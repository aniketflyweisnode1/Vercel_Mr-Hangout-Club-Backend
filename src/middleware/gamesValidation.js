const { body } = require('express-validator');
const { validationResult } = require('express-validator');

// Validation rules for creating a game
const validateCreateGame = [
  body('emozi')
    .trim()
    .notEmpty()
    .withMessage('Emoji is required')
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji must be between 1 and 10 characters'),
  body('images')
    .trim()
    .notEmpty()
    .withMessage('Image URL is required')
    .isURL()
    .withMessage('Image must be a valid URL'),
  body('Name')
    .trim()
    .notEmpty()
    .withMessage('Game name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Game name must be between 2 and 100 characters'),
  body('Playing_Prices')
    .notEmpty()
    .withMessage('Playing price is required')
    .isNumeric()
    .withMessage('Playing price must be a valid number')
    .isFloat({ min: 0 })
    .withMessage('Playing price must be a non-negative number'),
  body('Totel_Earning_Prices')
    .notEmpty()
    .withMessage('Total earning price is required')
    .isNumeric()
    .withMessage('Total earning price must be a valid number')
    .isFloat({ min: 0 })
    .withMessage('Total earning price must be a non-negative number'),
  body('Description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters')
];

// Validation rules for updating a game
const validateUpdateGame = [
  body('id')
    .notEmpty()
    .withMessage('Game ID is required')
    .isNumeric()
    .withMessage('Game ID must be a valid number'),
  body('emozi')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Emoji cannot be empty')
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji must be between 1 and 10 characters'),
  body('images')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Image URL cannot be empty')
    .isURL()
    .withMessage('Image must be a valid URL'),
  body('Name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Game name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Game name must be between 2 and 100 characters'),
  body('Playing_Prices')
    .optional()
    .isNumeric()
    .withMessage('Playing price must be a valid number')
    .isFloat({ min: 0 })
    .withMessage('Playing price must be a non-negative number'),
  body('Totel_Earning_Prices')
    .optional()
    .isNumeric()
    .withMessage('Total earning price must be a valid number')
    .isFloat({ min: 0 })
    .withMessage('Total earning price must be a non-negative number'),
  body('Description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty')
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters')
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
  validateCreateGame,
  validateUpdateGame,
  handleValidationErrors
};
