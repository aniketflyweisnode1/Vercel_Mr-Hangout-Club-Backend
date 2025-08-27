const { body, validationResult } = require('express-validator');

// Validation rules for creating a notification map user
const validateCreateNotificationMapUser = [
  body('notification_id')
    .notEmpty()
    .withMessage('Notification ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid notification ID'),
  
  body('User_id')
    .notEmpty()
    .withMessage('User ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
  body('isRead')
    .optional()
    .isBoolean()
    .withMessage('isRead must be a boolean value'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),
];

// Validation rules for updating a notification map user
const validateUpdateNotificationMapUser = [
  body('id')
    .notEmpty()
    .withMessage('Notification mapping ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid notification mapping ID'),
  
  body('notification_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid notification ID'),
  
  body('User_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
  body('isRead')
    .optional()
    .isBoolean()
    .withMessage('isRead must be a boolean value'),
  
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
  validateCreateNotificationMapUser,
  validateUpdateNotificationMapUser,
  handleValidationErrors
};
