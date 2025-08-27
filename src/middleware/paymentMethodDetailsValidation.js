const { body, validationResult } = require('express-validator');

// Validation rules for creating payment method details
const validateCreatePaymentMethodDetails = [
  body('Payment_Method_id')
    .notEmpty()
    .withMessage('Payment method ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid payment method ID'),
  
  body('Mobile')
    .trim()
    .notEmpty()
    .withMessage('Mobile number is required')
    .matches(/^[0-9]{10,15}$/)
    .withMessage('Mobile number must be between 10-15 digits'),
  
  body('UPI_Id')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('UPI ID must not exceed 50 characters'),
  
  body('Bank_name')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Bank name must not exceed 100 characters'),
  
  body('Holder_name')
    .trim()
    .notEmpty()
    .withMessage('Holder name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Holder name must be between 2 and 100 characters'),
  
  body('Account_no')
    .optional()
    .trim()
    .isLength({ min: 8, max: 20 })
    .withMessage('Account number must be between 8 and 20 characters'),
  
  body('IFSC_code')
    .optional()
    .trim()
    .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/)
    .withMessage('IFSC code must be in valid format (e.g., SBIN0001234)'),
  
  body('MICR_code')
    .optional()
    .trim()
    .matches(/^[0-9]{9}$/)
    .withMessage('MICR code must be exactly 9 digits'),
  
  body('Description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value')
];

// Validation rules for updating payment method details
const validateUpdatePaymentMethodDetails = [
  body('id')
    .notEmpty()
    .withMessage('Payment method details ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid payment method details ID'),
  
  body('Payment_Method_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid payment method ID'),
  
  body('Mobile')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Mobile number cannot be empty')
    .matches(/^[0-9]{10,15}$/)
    .withMessage('Mobile number must be between 10-15 digits'),
  
  body('UPI_Id')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('UPI ID must not exceed 50 characters'),
  
  body('Bank_name')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Bank name must not exceed 100 characters'),
  
  body('Holder_name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Holder name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Holder name must be between 2 and 100 characters'),
  
  body('Account_no')
    .optional()
    .trim()
    .isLength({ min: 8, max: 20 })
    .withMessage('Account number must be between 8 and 20 characters'),
  
  body('IFSC_code')
    .optional()
    .trim()
    .matches(/^[A-Z]{4}0[A-Z0-9]{6}$/)
    .withMessage('IFSC code must be in valid format (e.g., SBIN0001234)'),
  
  body('MICR_code')
    .optional()
    .trim()
    .matches(/^[0-9]{9}$/)
    .withMessage('MICR code must be exactly 9 digits'),
  
  body('Description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty')
    .isLength({ max: 500 })
    .withMessage('Description must not exceed 500 characters'),
  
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
  validateCreatePaymentMethodDetails,
  validateUpdatePaymentMethodDetails,
  handleValidationErrors
};
