const { body, param, validationResult } = require('express-validator');

// Validation middleware for creating an emoji
const validateCreateEmoji = [
  body('emozi')
    .notEmpty()
    .withMessage('Emoji is required')
    .isString()
    .withMessage('Emoji must be a string')
    .trim(),
  
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .isString()
    .withMessage('Name must be a string')
    .trim(),
  
  body('Description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim(),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];

// Validation middleware for updating an emoji
const validateUpdateEmoji = [
  body('id')
    .notEmpty()
    .withMessage('Emoji ID is required')
    .isInt({ min: 1 })
    .withMessage('Emoji ID must be a positive integer'),
  
  body('emozi')
    .optional()
    .isString()
    .withMessage('Emoji must be a string')
    .trim(),
  
  body('name')
    .optional()
    .isString()
    .withMessage('Name must be a string')
    .trim(),
  
  body('Description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim(),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];

// Validation middleware for ID parameter
const validateId = [
  param('id')
    .notEmpty()
    .withMessage('ID parameter is required')
    .isInt({ min: 1 })
    .withMessage('ID must be a positive integer'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }
    next();
  }
];

module.exports = {
  validateCreateEmoji,
  validateUpdateEmoji,
  validateId
};
