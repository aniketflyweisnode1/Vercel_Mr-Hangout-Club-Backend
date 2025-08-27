const { body, validationResult } = require('express-validator');

// Validation rules for creating a background color map avatar
const validateCreateBackgroundColorMapAvatar = [
  body('Background_color_id')
    .notEmpty()
    .withMessage('Background color ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid background color ID'),
  
  body('Avatar_id')
    .notEmpty()
    .withMessage('Avatar ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid avatar ID'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value')
];

// Validation rules for updating a background color map avatar
const validateUpdateBackgroundColorMapAvatar = [
  body('id')
    .notEmpty()
    .withMessage('Background color map avatar ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid background color map avatar ID'),
  
  body('Background_color_id')
    .optional()
    .notEmpty()
    .withMessage('Background color ID cannot be empty')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid background color ID'),
  
  body('Avatar_id')
    .optional()
    .notEmpty()
    .withMessage('Avatar ID cannot be empty')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid avatar ID'),
  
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
  validateCreateBackgroundColorMapAvatar,
  validateUpdateBackgroundColorMapAvatar,
  handleValidationErrors
};
