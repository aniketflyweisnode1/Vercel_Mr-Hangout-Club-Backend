const { body, validationResult } = require('express-validator');

// Validation rules for creating game history
const validateCreateGameHistory = [
  body('Emozi')
    .trim()
    .notEmpty()
    .withMessage('Emoji is required')
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji must be between 1 and 10 characters'),
  
  body('Images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  
  body('Images.*')
    .optional()
    .isString()
    .withMessage('Each image must be a string'),
  
  body('game_id')
    .notEmpty()
    .withMessage('Game ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid game ID'),
  
  body('play_Status')
    .optional()
    .isIn(['Win', 'Loss'])
    .withMessage('Play status must be either Win or Loss'),
  
  body('Win_Price_Coins')
    .notEmpty()
    .withMessage('Win price coins is required')
    .isFloat({ min: 0 })
    .withMessage('Win price coins must be a positive number'),
  
  body('Streaks')
    .notEmpty()
    .withMessage('Streaks is required')
    .isFloat({ min: 0 })
    .withMessage('Streaks must be a positive number'),
  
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

// Validation rules for updating game history
const validateUpdateGameHistory = [
  body('GameHistory_id')
    .notEmpty()
    .withMessage('Game history ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid game history ID'),
  
  body('Emozi')
    .optional()
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji must be between 1 and 10 characters'),
  
  body('Images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  
  body('Images.*')
    .optional()
    .isString()
    .withMessage('Each image must be a string'),
  
  body('game_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid game ID'),
  
  body('play_Status')
    .optional()
    .isIn(['Win', 'Loss'])
    .withMessage('Play status must be either Win or Loss'),
  
  body('Win_Price_Coins')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Win price coins must be a positive number'),
  
  body('Streaks')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Streaks must be a positive number'),
  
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
  validateCreateGameHistory,
  validateUpdateGameHistory,
  handleValidationErrors
};
