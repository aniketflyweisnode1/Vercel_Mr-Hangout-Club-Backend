const { body, validationResult } = require('express-validator');

// Validation rules for creating a referral map user
const validateCreateReferallMapUser = [
  body('Byuser_id')
    .notEmpty()
    .withMessage('By user ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
  body('Earning_Amount')
    .notEmpty()
    .withMessage('Earning amount is required')
    .isFloat({ min: 0 })
    .withMessage('Earning amount must be a non-negative number'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value')
];

// Validation rules for updating a referral map user
const validateUpdateReferallMapUser = [
  body('id')
    .notEmpty()
    .withMessage('Referral map user ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid referral map user ID'),
  
  body('Byuser_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
  body('Earning_Amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Earning amount must be a non-negative number'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value')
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
  validateCreateReferallMapUser,
  validateUpdateReferallMapUser,
  handleValidationErrors
};
