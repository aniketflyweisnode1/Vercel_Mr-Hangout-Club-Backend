const { body } = require('express-validator');
const { validationResult } = require('express-validator');

// Validation rules for creating an astrologer book plan
const validateCreateAstologerBookPlan = [
  body('emozi')
    .trim()
    .notEmpty()
    .withMessage('Emoji is required')
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji must be between 1 and 10 characters'),
  body('images')
    .trim()
    .notEmpty()
    .withMessage('Image URL is required')
    .isURL()
    .withMessage('Image must be a valid URL'),
  body('PlanName')
    .trim()
    .notEmpty()
    .withMessage('Plan name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Plan name must be between 2 and 100 characters'),
  body('facility_1')
    .trim()
    .notEmpty()
    .withMessage('Facility 1 is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Facility 1 must be between 2 and 200 characters'),
  body('facility_2')
    .trim()
    .notEmpty()
    .withMessage('Facility 2 is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Facility 2 must be between 2 and 200 characters'),
  body('facility_3')
    .trim()
    .notEmpty()
    .withMessage('Facility 3 is required')
    .isLength({ min: 2, max: 200 })
    .withMessage('Facility 3 must be between 2 and 200 characters'),
  body('Prices')
    .notEmpty()
    .withMessage('Price is required')
    .isNumeric()
    .withMessage('Price must be a valid number')
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number'),
  body('Description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters')
];

// Validation rules for updating an astrologer book plan
const validateUpdateAstologerBookPlan = [
  body('id')
    .notEmpty()
    .withMessage('Astrologer book plan ID is required')
    .isNumeric()
    .withMessage('Astrologer book plan ID must be a valid number'),
  body('emozi')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Emoji cannot be empty')
    .isLength({ min: 1, max: 10 })
    .withMessage('Emoji must be between 1 and 10 characters'),
  body('images')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Image URL cannot be empty')
    .isURL()
    .withMessage('Image must be a valid URL'),
  body('PlanName')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Plan name cannot be empty')
    .isLength({ min: 2, max: 100 })
    .withMessage('Plan name must be between 2 and 100 characters'),
  body('facility_1')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Facility 1 cannot be empty')
    .isLength({ min: 2, max: 200 })
    .withMessage('Facility 1 must be between 2 and 200 characters'),
  body('facility_2')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Facility 2 cannot be empty')
    .isLength({ min: 2, max: 200 })
    .withMessage('Facility 2 must be between 2 and 200 characters'),
  body('facility_3')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Facility 3 cannot be empty')
    .isLength({ min: 2, max: 200 })
    .withMessage('Facility 3 must be between 2 and 200 characters'),
  body('Prices')
    .optional()
    .isNumeric()
    .withMessage('Price must be a valid number')
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number'),
  body('Description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Description cannot be empty')
    .isLength({ min: 10, max: 500 })
    .withMessage('Description must be between 10 and 500 characters')
];

// Handle validation errors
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
  validateCreateAstologerBookPlan,
  validateUpdateAstologerBookPlan,
  handleValidationErrors
};
