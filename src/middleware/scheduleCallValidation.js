const { body, param, validationResult } = require('express-validator');

// Validation middleware for creating a schedule call
const validateCreateScheduleCall = [
  body('Call_type_id')
    .notEmpty()
    .withMessage('Call type ID is required')
    .isInt({ min: 1 })
    .withMessage('Call type ID must be a positive integer'),
  
  body('emozi')
    .notEmpty()
    .withMessage('Emoji is required')
    .isString()
    .withMessage('Emoji must be a string')
    .trim(),
  
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  
  body('Date')
    .notEmpty()
    .withMessage('Date is required')
    .isISO8601()
    .withMessage('Date must be a valid ISO 8601 date'),
  
  body('Time')
    .notEmpty()
    .withMessage('Time is required')
    .isString()
    .withMessage('Time must be a string')
    .trim(),
  
  body('Remarks')
    .optional()
    .isString()
    .withMessage('Remarks must be a string')
    .trim(),
  
  body('Astologer_id')
    .notEmpty()
    .withMessage('Astologer ID is required')
    .isInt({ min: 1 })
    .withMessage('Astologer ID must be a positive integer'),
  
  body('Prices')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  
  body('payment_status')
    .optional()
    .isIn(['Pending', 'Failed', 'Success'])
    .withMessage('Payment status must be one of: Pending, Failed, Success'),
  
  body('Trangaction_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Transaction ID must be a positive integer'),
  
  body('expiryDate')
    .notEmpty()
    .withMessage('Expiry date is required')
    .isISO8601()
    .withMessage('Expiry date must be a valid ISO 8601 date'),
  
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

// Validation middleware for updating a schedule call
const validateUpdateScheduleCall = [
  body('id')
    .notEmpty()
    .withMessage('Schedule call ID is required')
    .isInt({ min: 1 })
    .withMessage('Schedule call ID must be a positive integer'),
  
  body('Call_type_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Call type ID must be a positive integer'),
  
  body('emozi')
    .optional()
    .isString()
    .withMessage('Emoji must be a string')
    .trim(),
  
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array'),
  
  body('Date')
    .optional()
    .isISO8601()
    .withMessage('Date must be a valid ISO 8601 date'),
  
  body('Time')
    .optional()
    .isString()
    .withMessage('Time must be a string')
    .trim(),
  
  body('Remarks')
    .optional()
    .isString()
    .withMessage('Remarks must be a string')
    .trim(),
  
  body('Astologer_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Astologer ID must be a positive integer'),
  
  body('Prices')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  
  body('payment_status')
    .optional()
    .isIn(['Pending', 'Failed', 'Success'])
    .withMessage('Payment status must be one of: Pending, Failed, Success'),
  
  body('Trangaction_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Transaction ID must be a positive integer'),
  
  body('expiryDate')
    .optional()
    .isISO8601()
    .withMessage('Expiry date must be a valid ISO 8601 date'),
  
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

// Validation middleware for astologer ID parameter
const validateAstologerId = [
  param('astologerId')
    .notEmpty()
    .withMessage('Astologer ID parameter is required')
    .isInt({ min: 1 })
    .withMessage('Astologer ID must be a positive integer'),
  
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

// Validation middleware for schedule call ID parameter
const validateScheduleCallId = [
  param('scheduleCallId')
    .notEmpty()
    .withMessage('Schedule call ID parameter is required')
    .isInt({ min: 1 })
    .withMessage('Schedule call ID must be a positive integer'),
  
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
  validateCreateScheduleCall,
  validateUpdateScheduleCall,
  validateId,
  validateAstologerId,
  validateScheduleCallId
};
