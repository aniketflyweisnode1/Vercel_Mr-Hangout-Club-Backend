const { body } = require('express-validator');
const { validationResult } = require('express-validator');

// Validation rules for creating a scratch card
const validateCreateScratchCard = [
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
  body('CardName')
    .trim()
    .notEmpty()
    .withMessage('Card name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Card name must be between 2 and 100 characters'),
  body('TotalCoins')
    .notEmpty()
    .withMessage('Total coins is required')
    .isNumeric()
    .withMessage('Total coins must be a valid number')
    .isInt({ min: 0 })
    .withMessage('Total coins must be a non-negative integer'),
  body('Prices')
    .notEmpty()
    .withMessage('Price is required')
    .isNumeric()
    .withMessage('Price must be a valid number')
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number'),
  body('Description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters')
];

// Validation rules for updating a scratch card
const validateUpdateScratchCard = [
  body('id')
    .notEmpty()
    .withMessage('Scratch card ID is required')
    .isNumeric()
    .withMessage('Scratch card ID must be a valid number'),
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
  body('CardName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Card name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Card name must be between 2 and 100 characters'),
  body('TotalCoins')
    .optional()
    .isNumeric()
    .withMessage('Total coins must be a valid number')
    .isInt({ min: 0 })
    .withMessage('Total coins must be a non-negative integer'),
  body('Prices')
    .optional()
    .isNumeric()
    .withMessage('Price must be a valid number')
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number'),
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
  validateCreateScratchCard,
  validateUpdateScratchCard,
  handleValidationErrors
};
