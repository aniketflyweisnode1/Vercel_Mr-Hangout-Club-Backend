const { body } = require('express-validator');
const { validationResult } = require('express-validator');

// Validation rules for creating a games map user
const validateCreateGamesMapUser = [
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
  body('GameStatus')
    .optional()
    .isIn(['pending', 'active', 'completed', 'cancelled'])
    .withMessage('Game status must be one of: pending, active, completed, cancelled'),
  body('Win_user_id')
    .optional()
    .isNumeric()
    .withMessage('Win user ID must be a valid number')
    .isInt({ min: 1 })
    .withMessage('Win user ID must be a positive integer'),
  body('Description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters')
];

// Validation rules for updating a games map user
const validateUpdateGamesMapUser = [
  body('id')
    .notEmpty()
    .withMessage('Games map user ID is required')
    .isNumeric()
    .withMessage('Games map user ID must be a valid number'),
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
  body('GameStatus')
    .optional()
    .isIn(['pending', 'active', 'completed', 'cancelled'])
    .withMessage('Game status must be one of: pending, active, completed, cancelled'),
  body('Win_user_id')
    .optional()
    .isNumeric()
    .withMessage('Win user ID must be a valid number')
    .isInt({ min: 1 })
    .withMessage('Win user ID must be a positive integer'),
  body('Description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters')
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
  validateCreateGamesMapUser,
  validateUpdateGamesMapUser,
  handleValidationErrors
};
