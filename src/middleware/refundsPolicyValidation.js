const { body, param, validationResult } = require('express-validator');

// Validation middleware for creating a refunds policy
const validateCreateRefundsPolicy = [
  body('Emozi')
    .notEmpty()
    .withMessage('Emoji is required')
    .isString()
    .withMessage('Emoji must be a string')
    .trim(),
  
  body('policy')
    .notEmpty()
    .withMessage('Policy is required')
    .isString()
    .withMessage('Policy must be a string')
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

// Validation middleware for updating a refunds policy
const validateUpdateRefundsPolicy = [
  body('id')
    .notEmpty()
    .withMessage('Refunds policy ID is required')
    .isInt({ min: 1 })
    .withMessage('Refunds policy ID must be a positive integer'),
  
  body('Emozi')
    .optional()
    .isString()
    .withMessage('Emoji must be a string')
    .trim(),
  
  body('policy')
    .optional()
    .isString()
    .withMessage('Policy must be a string')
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
  validateCreateRefundsPolicy,
  validateUpdateRefundsPolicy,
  validateId
};
