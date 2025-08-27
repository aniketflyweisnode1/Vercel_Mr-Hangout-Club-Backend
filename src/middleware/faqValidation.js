const { body, param, validationResult } = require('express-validator');

// Validation middleware for creating a FAQ
const validateCreateFAQ = [
  body('question')
    .notEmpty()
    .withMessage('Question is required')
    .isString()
    .withMessage('Question must be a string')
    .trim(),
  
  body('question_emozi')
    .notEmpty()
    .withMessage('Question emoji is required')
    .isString()
    .withMessage('Question emoji must be a string')
    .trim(),
  
  body('answer')
    .notEmpty()
    .withMessage('Answer is required')
    .isString()
    .withMessage('Answer must be a string')
    .trim(),
  
  body('answer_emozi')
    .notEmpty()
    .withMessage('Answer emoji is required')
    .isString()
    .withMessage('Answer emoji must be a string')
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

// Validation middleware for updating a FAQ
const validateUpdateFAQ = [
  body('id')
    .notEmpty()
    .withMessage('FAQ ID is required')
    .isInt({ min: 1 })
    .withMessage('FAQ ID must be a positive integer'),
  
  body('question')
    .optional()
    .isString()
    .withMessage('Question must be a string')
    .trim(),
  
  body('question_emozi')
    .optional()
    .isString()
    .withMessage('Question emoji must be a string')
    .trim(),
  
  body('answer')
    .optional()
    .isString()
    .withMessage('Answer must be a string')
    .trim(),
  
  body('answer_emozi')
    .optional()
    .isString()
    .withMessage('Answer emoji must be a string')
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
  validateCreateFAQ,
  validateUpdateFAQ,
  validateId
};
