const { body, validationResult } = require('express-validator');

// Validation rules for creating a notification
const validateCreateNotification = [
  body('notification_type_id')
    .notEmpty()
    .withMessage('Notification type ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid notification type ID'),
  
  body('notification_text')
    .trim()
    .notEmpty()
    .withMessage('Notification text is required')
    .isLength({ min: 5, max: 500 })
    .withMessage('Notification text must be between 5 and 500 characters'),
  
  body('notification_emozi')
    .trim()
    .notEmpty()
    .withMessage('Notification emoji is required')
    .isLength({ min: 1, max: 10 })
    .withMessage('Notification emoji must be between 1 and 10 characters'),
  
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

// Validation rules for updating a notification
const validateUpdateNotification = [
  body('id')
    .notEmpty()
    .withMessage('Notification ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid notification ID'),
  
  body('notification_type_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid notification type ID'),
  
  body('notification_text')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Notification text must be between 5 and 500 characters'),
  
  body('notification_emozi')
    .optional()
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage('Notification emoji must be between 1 and 10 characters'),
  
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
  validateCreateNotification,
  validateUpdateNotification,
  handleValidationErrors
};
