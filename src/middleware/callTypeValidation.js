const { body, param, validationResult } = require('express-validator');

// Validation middleware for creating a call type
const validateCreateCallType = [
  body('Call_type')
    .optional()
    .isIn(['Schedule', 'Intent'])
    .withMessage('Call type must be either Schedule or Intent'),
  
  body('emozi')
    .notEmpty()
    .withMessage('Emoji is required')
    .isString()
    .withMessage('Emoji must be a string')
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

// Validation middleware for updating a call type
const validateUpdateCallType = [
  body('id')
    .notEmpty()
    .withMessage('Call type ID is required')
    .isInt({ min: 1 })
    .withMessage('Call type ID must be a positive integer'),
  
  body('Call_type')
    .optional()
    .isIn(['Schedule', 'Intent'])
    .withMessage('Call type must be either Schedule or Intent'),
  
  body('emozi')
    .optional()
    .isString()
    .withMessage('Emoji must be a string')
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
  validateCreateCallType,
  validateUpdateCallType,
  validateId
};
