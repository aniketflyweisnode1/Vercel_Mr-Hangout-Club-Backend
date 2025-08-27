const { body, validationResult } = require('express-validator');

// Validation rules for creating app service
const createAppServicesValidation = [
  body('Service_name')
    .notEmpty()
    .withMessage('Service name is required')
    .isString()
    .withMessage('Service name must be a string')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Service name must be between 2 and 100 characters'),
  
  body('Description')
    .notEmpty()
    .withMessage('Description is required')
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Description must be between 5 and 500 characters'),
  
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

// Validation rules for updating app service
const updateAppServicesValidation = [
  body('Service_id')
    .notEmpty()
    .withMessage('Service_id is required')
    .isNumeric()
    .withMessage('Service_id must be a number'),
  
  body('Service_name')
    .optional()
    .isString()
    .withMessage('Service name must be a string')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Service name must be between 2 and 100 characters'),
  
  body('Description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Description must be between 5 and 500 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),
  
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
  createAppServicesValidation,
  updateAppServicesValidation
};
