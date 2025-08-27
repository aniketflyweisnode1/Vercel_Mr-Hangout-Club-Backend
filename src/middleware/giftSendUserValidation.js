const { body, validationResult } = require('express-validator');

// Validation rules for creating gift send user
const createGiftSendUserValidation = [
  body('To_user_id')
    .notEmpty()
    .withMessage('To_user_id is required')
    .isNumeric()
    .withMessage('To_user_id must be a number'),
  
  body('From_user_id')
    .notEmpty()
    .withMessage('From_user_id is required')
    .isNumeric()
    .withMessage('From_user_id must be a number'),
  
  body('Gift_id')
    .notEmpty()
    .withMessage('Gift_id is required')
    .isNumeric()
    .withMessage('Gift_id must be a number'),
  
  body('Description')
    .notEmpty()
    .withMessage('Description is required')
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Description must be between 1 and 1000 characters')
];

// Validation rules for updating gift send user
const updateGiftSendUserValidation = [
  body('Gift_Send_user_id')
    .notEmpty()
    .withMessage('Gift_Send_user_id is required')
    .isNumeric()
    .withMessage('Gift_Send_user_id must be a number'),
  
  body('To_user_id')
    .optional()
    .isNumeric()
    .withMessage('To_user_id must be a number'),
  
  body('From_user_id')
    .optional()
    .isNumeric()
    .withMessage('From_user_id must be a number'),
  
  body('Gift_id')
    .optional()
    .isNumeric()
    .withMessage('Gift_id must be a number'),
  
  body('accepted_Status')
    .optional()
    .isIn(['Pending', 'Accepted', 'Reject'])
    .withMessage('accepted_Status must be one of: Pending, Accepted, Reject'),
  
  body('Description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Description must be between 1 and 1000 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean')
];

// Middleware to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg
      }))
    });
  }
  next();
};

module.exports = {
  createGiftSendUserValidation,
  updateGiftSendUserValidation,
  handleValidationErrors
};
