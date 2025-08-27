const { body, validationResult } = require('express-validator');

// Validation rules for creating coins pack map user
const createCoinsPacksMapUserValidation = [
  body('CoinsPacks_id')
    .notEmpty()
    .withMessage('CoinsPacks_id is required')
    .isNumeric()
    .withMessage('CoinsPacks_id must be a number'),
  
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

// Validation rules for updating coins pack map user
const updateCoinsPacksMapUserValidation = [
  body('CoinsPacksmap_id')
    .notEmpty()
    .withMessage('CoinsPacksmap_id is required')
    .isNumeric()
    .withMessage('CoinsPacksmap_id must be a number'),
  
  body('CoinsPacks_id')
    .optional()
    .isNumeric()
    .withMessage('CoinsPacks_id must be a number'),
  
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
  createCoinsPacksMapUserValidation,
  updateCoinsPacksMapUserValidation
};
