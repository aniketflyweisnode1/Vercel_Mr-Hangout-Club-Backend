const { body, validationResult } = require('express-validator');

// Validation rules for creating an offer
const validateCreateOffer = [
  body('offer_type_id')
    .notEmpty()
    .withMessage('Offer type ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid offer type ID'),
  
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  
  body('offer_text')
    .trim()
    .notEmpty()
    .withMessage('Offer text is required')
    .isLength({ min: 5, max: 500 })
    .withMessage('Offer text must be between 5 and 500 characters'),
  
  body('price')
    .notEmpty()
    .withMessage('Price is required')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  
  body('earning_type')
    .notEmpty()
    .withMessage('Earning type is required')
    .isIn(['Coin', 'Points', 'Fee Call', 'Discount'])
    .withMessage('Earning type must be one of: Coin, Points, Fee Call, Discount'),
  
  body('offer_emozi')
    .trim()
    .notEmpty()
    .withMessage('Offer emoji is required')
    .isLength({ min: 1, max: 10 })
    .withMessage('Offer emoji must be between 1 and 10 characters'),
  
  body('Description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 5, max: 500 })
    .withMessage('Description must be between 5 and 500 characters'),
  
  body('expiryDate')
    .notEmpty()
    .withMessage('Expiry date is required')
    .isISO8601()
    .withMessage('Expiry date must be a valid date')
    .custom((value) => {
      const expiryDate = new Date(value);
      const now = new Date();
      return expiryDate > now;
    })
    .withMessage('Expiry date must be in the future'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),
];

// Validation rules for updating an offer
const validateUpdateOffer = [
  body('id')
    .notEmpty()
    .withMessage('Offer ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid offer ID'),
  
  body('offer_type_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid offer type ID'),
  
  body('title')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
  
  body('offer_text')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Offer text must be between 5 and 500 characters'),
  
  body('price')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  
  body('earning_type')
    .optional()
    .isIn(['Coin', 'Points', 'Fee Call', 'Discount'])
    .withMessage('Earning type must be one of: Coin, Points, Fee Call, Discount'),
  
  body('offer_emozi')
    .optional()
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage('Offer emoji must be between 1 and 10 characters'),
  
  body('Description')
    .optional()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Description must be between 5 and 500 characters'),
  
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
  validateCreateOffer,
  validateUpdateOffer,
  handleValidationErrors
};
