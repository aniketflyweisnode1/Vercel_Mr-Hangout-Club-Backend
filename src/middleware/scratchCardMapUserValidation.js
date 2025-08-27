const { body } = require('express-validator');
const { validationResult } = require('express-validator');

// Validation rules for creating a scratch card map user
const validateCreateScratchCardMapUser = [
  body('Game_id')
    .notEmpty()
    .withMessage('Game ID is required')
    .isNumeric()
    .withMessage('Game ID must be a valid number')
    .isInt({ min: 1 })
    .withMessage('Game ID must be a positive integer'),
  body('user_id')
    .notEmpty()
    .withMessage('User ID is required')
    .isNumeric()
    .withMessage('User ID must be a valid number')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),
  body('IsScratch')
    .optional()
    .isBoolean()
    .withMessage('IsScratch must be a boolean value'),
  body('payment_status')
    .optional()
    .isIn(['pending', 'completed', 'failed', 'refunded'])
    .withMessage('Payment status must be one of: pending, completed, failed, refunded'),
  body('expiryDate')
    .notEmpty()
    .withMessage('Expiry date is required')
    .isISO8601()
    .withMessage('Expiry date must be a valid date')
];

// Validation rules for updating a scratch card map user
const validateUpdateScratchCardMapUser = [
  body('id')
    .notEmpty()
    .withMessage('Scratch card map user ID is required')
    .isNumeric()
    .withMessage('Scratch card map user ID must be a valid number'),
  body('Game_id')
    .optional()
    .isNumeric()
    .withMessage('Game ID must be a valid number')
    .isInt({ min: 1 })
    .withMessage('Game ID must be a positive integer'),
  body('user_id')
    .optional()
    .isNumeric()
    .withMessage('User ID must be a valid number')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),
  body('IsScratch')
    .optional()
    .isBoolean()
    .withMessage('IsScratch must be a boolean value'),
  body('payment_status')
    .optional()
    .isIn(['pending', 'completed', 'failed', 'refunded'])
    .withMessage('Payment status must be one of: pending, completed, failed, refunded'),
  body('expiryDate')
    .optional()
    .isISO8601()
    .withMessage('Expiry date must be a valid date')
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
  validateCreateScratchCardMapUser,
  validateUpdateScratchCardMapUser,
  handleValidationErrors
};
