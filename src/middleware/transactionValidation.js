const { body, validationResult } = require('express-validator');

// Validation rules for creating a transaction
const validateCreateTransaction = [
  body('transaction_type_id')
    .notEmpty()
    .withMessage('Transaction type ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid transaction type ID'),
  
  body('Send-By-User_id')
    .notEmpty()
    .withMessage('Send by user ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
  body('AmountType_id')
    .notEmpty()
    .withMessage('Amount type ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid amount type ID'),
  
  body('Amount')
    .notEmpty()
    .withMessage('Amount is required')
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be a positive number'),
  
  body('walletType_id')
    .notEmpty()
    .withMessage('Wallet type ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid wallet type ID'),
  
  body('Transaction_status')
    .optional()
    .isIn(['Pending', 'Failed', 'Success'])
    .withMessage('Transaction status must be one of: Pending, Failed, Success'),
  
  body('Payment_Method_details_id')
    .notEmpty()
    .withMessage('Payment method details ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid payment method details ID'),
  
  body('Transaction_No')
    .trim()
    .notEmpty()
    .withMessage('Transaction number is required')
    .isLength({ min: 5, max: 50 })
    .withMessage('Transaction number must be between 5 and 50 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value')
];

// Validation rules for updating a transaction
const validateUpdateTransaction = [
  body('id')
    .notEmpty()
    .withMessage('Transaction ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid transaction ID'),
  
  body('transaction_type_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid transaction type ID'),
  
  body('Send-By-User_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
  body('AmountType_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid amount type ID'),
  
  body('Amount')
    .optional()
    .isFloat({ min: 0.01 })
    .withMessage('Amount must be a positive number'),
  
  body('walletType_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid wallet type ID'),
  
  body('Transaction_status')
    .optional()
    .isIn(['Pending', 'Failed', 'Success'])
    .withMessage('Transaction status must be one of: Pending, Failed, Success'),
  
  body('Payment_Method_details_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid payment method details ID'),
  
  body('Transaction_No')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Transaction number cannot be empty')
    .isLength({ min: 5, max: 50 })
    .withMessage('Transaction number must be between 5 and 50 characters'),
  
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
  validateCreateTransaction,
  validateUpdateTransaction,
  handleValidationErrors
};
