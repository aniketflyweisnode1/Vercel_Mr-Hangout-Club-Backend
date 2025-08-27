const { body, validationResult } = require('express-validator');

// Validation rules for creating live compaings
const createLiveCompaingsValidation = [
  body('emozi')
    .notEmpty()
    .withMessage('Emozi is required')
    .isString()
    .withMessage('Emozi must be a string')
    .trim(),
  
  body('images')
    .notEmpty()
    .withMessage('Images is required')
    .isString()
    .withMessage('Images must be a string')
    .trim(),
  
  body('PackName')
    .notEmpty()
    .withMessage('PackName is required')
    .isString()
    .withMessage('PackName must be a string')
    .trim(),
  
  body('TotalCoins')
    .notEmpty()
    .withMessage('TotalCoins is required')
    .isNumeric()
    .withMessage('TotalCoins must be a number')
    .isInt({ min: 0 })
    .withMessage('TotalCoins must be a positive integer'),
  
  body('Prices')
    .notEmpty()
    .withMessage('Prices is required')
    .isNumeric()
    .withMessage('Prices must be a number')
    .isFloat({ min: 0 })
    .withMessage('Prices must be a positive number'),
  
  body('Description')
    .notEmpty()
    .withMessage('Description is required')
    .isString()
    .withMessage('Description must be a string')
    .trim(),
  
  body('expiryDate')
    .notEmpty()
    .withMessage('Expiry date is required')
    .isISO8601()
    .withMessage('Expiry date must be a valid date')
    .custom((value) => {
      const expiryDate = new Date(value);
      const now = new Date();
      return expiryDate > now;
    })
    .withMessage('Expiry date must be in the future'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors.array()
      });
    }
    next();
  }
];

// Validation rules for updating live compaings
const updateLiveCompaingsValidation = [
  body('live_compaings_id')
    .notEmpty()
    .withMessage('live_compaings_id is required')
    .isNumeric()
    .withMessage('live_compaings_id must be a number'),
  
  body('emozi')
    .optional()
    .isString()
    .withMessage('Emozi must be a string')
    .trim(),
  
  body('images')
    .optional()
    .isString()
    .withMessage('Images must be a string')
    .trim(),
  
  body('PackName')
    .optional()
    .isString()
    .withMessage('PackName must be a string')
    .trim(),
  
  body('TotalCoins')
    .optional()
    .isNumeric()
    .withMessage('TotalCoins must be a number')
    .isInt({ min: 0 })
    .withMessage('TotalCoins must be a positive integer'),
  
  body('Prices')
    .optional()
    .isNumeric()
    .withMessage('Prices must be a number')
    .isFloat({ min: 0 })
    .withMessage('Prices must be a positive number'),
  
  body('Description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim(),
  
  body('expiryDate')
    .optional()
    .isISO8601()
    .withMessage('Expiry date must be a valid date')
    .custom((value) => {
      if (!value) return true; // Allow empty for optional updates
      const expiryDate = new Date(value);
      const now = new Date();
      return expiryDate > now;
    })
    .withMessage('Expiry date must be in the future'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors.array()
      });
    }
    next();
  }
];

module.exports = {
  createLiveCompaingsValidation,
  updateLiveCompaingsValidation
};
