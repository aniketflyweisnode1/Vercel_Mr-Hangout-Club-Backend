const { body, validationResult } = require('express-validator');

// Validation rules for creating feedback
const createFeedBackValidation = [
  body('emozi')
    .notEmpty()
    .withMessage('Emozi is required')
    .isString()
    .withMessage('Emozi must be a string')
    .trim(),
  
  body('reteing')
    .notEmpty()
    .withMessage('Rating is required')
    .isNumeric()
    .withMessage('Rating must be a number')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  
  
  body('feedbackFor')
    .notEmpty()
    .withMessage('Feedback for is required')
    .isIn(['Session', 'User', 'Game', 'Service'])
    .withMessage('Feedback for must be one of: Session, User, Game, Service'),
  
  body('feedbackBy_id')
    .notEmpty()
    .withMessage('Feedback by ID is required')
    .isNumeric()
    .withMessage('Feedback by ID must be a number')
    .isInt({ min: 1 })
    .withMessage('Feedback by ID must be a positive integer'),
  
  body('Description')
    .notEmpty()
    .withMessage('Description is required')
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ min: 5, max: 1000 })
    .withMessage('Description must be between 5 and 1000 characters'),
  
  
  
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

// Validation rules for updating feedback
const updateFeedBackValidation = [
  body('FeedBack_id')
    .notEmpty()
    .withMessage('FeedBack_id is required')
    .isNumeric()
    .withMessage('FeedBack_id must be a number'),
  
  body('emozi')
    .optional()
    .isString()
    .withMessage('Emozi must be a string')
    .trim(),
  
  body('reteing')
    .optional()
    .isNumeric()
    .withMessage('Rating must be a number')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  body('user_id')
    .optional()
    .isNumeric()
    .withMessage('User ID must be a number')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),
  
  body('feedbackFor')
    .optional()
    .isIn(['Session', 'User', 'Game', 'Service'])
    .withMessage('Feedback for must be one of: Session, User, Game, Service'),
  
  body('feedbackBy_id')
    .optional()
    .isNumeric()
    .withMessage('Feedback by ID must be a number')
    .isInt({ min: 1 })
    .withMessage('Feedback by ID must be a positive integer'),
  
  body('Description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ min: 5, max: 1000 })
    .withMessage('Description must be between 5 and 1000 characters'),
  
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
  createFeedBackValidation,
  updateFeedBackValidation
};
