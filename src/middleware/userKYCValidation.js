const { body, param, validationResult } = require('express-validator');

// Validation middleware for creating a user KYC
const validateCreateUserKYC = [
  body('User_Id')
    .notEmpty()
    .withMessage('User ID is required')
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),
  
  body('Document_Name')
    .notEmpty()
    .withMessage('Document name is required')
    .isString()
    .withMessage('Document name must be a string')
    .trim(),
  
  body('Attech')
    .notEmpty()
    .withMessage('Attachment is required')
    .isString()
    .withMessage('Attachment must be a string')
    .trim(),
  
  body('Description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim(),
  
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

// Validation middleware for updating a user KYC
const validateUpdateUserKYC = [
  body('id')
    .notEmpty()
    .withMessage('User KYC ID is required')
    .isInt({ min: 1 })
    .withMessage('User KYC ID must be a positive integer'),
  
  body('User_Id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('User ID must be a positive integer'),
  
  body('Document_Name')
    .optional()
    .isString()
    .withMessage('Document name must be a string')
    .trim(),
  
  body('Attech')
    .optional()
    .isString()
    .withMessage('Attachment must be a string')
    .trim(),
  
  body('Description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim(),
  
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

module.exports = {
  validateCreateUserKYC,
  validateUpdateUserKYC,
  validateId
};
