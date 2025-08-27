const { body, validationResult } = require('express-validator');

// Validation rules for creating gift type
const createGiftTypeValidation = [
  body('emozi')
    .notEmpty()
    .withMessage('Emozi is required')
    .isString()
    .withMessage('Emozi must be a string')
    .trim(),
  
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array')
    .custom((value) => {
      if (value && !Array.isArray(value)) {
        throw new Error('Images must be an array');
      }
      if (value && value.some(img => typeof img !== 'string')) {
        throw new Error('All images must be strings');
      }
      return true;
    }),
  
  body('type_name')
    .notEmpty()
    .withMessage('Type name is required')
    .isString()
    .withMessage('Type name must be a string')
    .trim(),
  

];

// Validation rules for updating gift type
const updateGiftTypeValidation = [
  body('Gift_type_id')
    .notEmpty()
    .withMessage('Gift_type_id is required')
    .isNumeric()
    .withMessage('Gift_type_id must be a number'),
  
  body('emozi')
    .optional()
    .isString()
    .withMessage('Emozi must be a string')
    .trim(),
  
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array')
    .custom((value) => {
      if (value && !Array.isArray(value)) {
        throw new Error('Images must be an array');
      }
      if (value && value.some(img => typeof img !== 'string')) {
        throw new Error('All images must be strings');
      }
      return true;
    }),
  
  body('type_name')
    .optional()
    .isString()
    .withMessage('Type name must be a string')
    .trim(),
  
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
  createGiftTypeValidation,
  updateGiftTypeValidation,
  handleValidationErrors
};
