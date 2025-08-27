const { body, validationResult } = require('express-validator');

// Validation rules for creating live compaings map user
const createLiveCompaingsMapUserValidation = [
  body('live_compaings_id')
    .notEmpty()
    .withMessage('live_compaings_id is required')
    .isNumeric()
    .withMessage('live_compaings_id must be a number'),
  
  body('user_id')
    .notEmpty()
    .withMessage('user_id is required')
    .isNumeric()
    .withMessage('user_id must be a number'),
  
  body('transaction_id')
    .notEmpty()
    .withMessage('transaction_id is required')
    .isNumeric()
    .withMessage('transaction_id must be a number'),
  
  body('payment_status')
    .optional()
    .isIn(['Pending', 'Failed', 'Success'])
    .withMessage('payment_status must be one of: Pending, Failed, Success'),
  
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

// Validation rules for updating live compaings map user
const updateLiveCompaingsMapUserValidation = [
  body('LiveCompaingsMap_id')
    .notEmpty()
    .withMessage('LiveCompaingsMap_id is required')
    .isNumeric()
    .withMessage('LiveCompaingsMap_id must be a number'),
  
  body('live_compaings_id')
    .optional()
    .isNumeric()
    .withMessage('live_compaings_id must be a number'),
  
  body('user_id')
    .optional()
    .isNumeric()
    .withMessage('user_id must be a number'),
  
  body('transaction_id')
    .optional()
    .isNumeric()
    .withMessage('transaction_id must be a number'),
  
  body('payment_status')
    .optional()
    .isIn(['Pending', 'Failed', 'Success'])
    .withMessage('payment_status must be one of: Pending, Failed, Success'),
  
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
  createLiveCompaingsMapUserValidation,
  updateLiveCompaingsMapUserValidation
};
