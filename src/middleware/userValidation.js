const { body, validationResult } = require('express-validator');

// Validation rules for creating a user
const validateCreateUser = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  body('mobile')
    .trim()
    .matches(/^[0-9]{10,15}$/)
    .withMessage('Mobile number must be between 10-15 digits'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('role_id')
    .notEmpty()
    .withMessage('Role ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid role ID'),
  
  body('user_type_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user type ID'),
  
  body('address')
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Address must be between 5 and 200 characters'),
  
  body('city_id')
    .notEmpty()
    .withMessage('City ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid city ID'),
  
  body('state_id')
    .notEmpty()
    .withMessage('State ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid state ID'),
  
  body('country_id')
    .notEmpty()
    .withMessage('Country ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid country ID'),
  
  body('user_pic')
    .optional()
    .isURL()
    .withMessage('User picture must be a valid URL'),
  
  body('gender')
    .optional()
    .isIn(['Male', 'Female', 'Other'])
    .withMessage('Gender must be Male, Female, or Other'),
  
  body('born_date')
    .optional()
    .isISO8601()
    .withMessage('Born date must be a valid date'),
  
  body('sparks_vibe')
    .optional()
    .isArray()
    .withMessage('Sparks vibe must be an array'),
  
  body('Background_color')
    .optional()
    .isString()
    .withMessage('Background color must be a string'),
  
  body('ReferralCode')
    .optional()
    .isString()
    .withMessage('Referral code must be a string'),
  
  body('DOB')
    .optional()
    .isISO8601()
    .withMessage('DOB must be a valid date'),
  
  body('birth_time')
    .optional()
    .isString()
    .withMessage('Birth time must be a string'),
  
  body('birth_location')
    .optional()
    .isString()
    .withMessage('Birth location must be a string'),
  
  body('Relationship_status')
    .optional()
    .isIn(['In a relationship', 'Single', 'Married', 'Engaged', 'Divorced', 'Widow'])
    .withMessage('Relationship status must be one of the valid options'),
  
  body('Analysing')
    .optional()
    .isIn(['Sagittarius', 'Leo', 'Earth', 'Feminine', null])
    .withMessage('Analysing must be one of the valid options'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),
  

];

// Validation rules for updating a user
const validateUpdateUser = [
  body('id')
    .notEmpty()
    .withMessage('User ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  body('mobile')
    .optional()
    .trim()
    .matches(/^[0-9]{10,15}$/)
    .withMessage('Mobile number must be between 10-15 digits'),
  
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  
  body('role_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid role ID'),
  
  body('user_type_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user type ID'),
  
  body('address')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Address must be between 5 and 200 characters'),
  
  body('city_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid city ID'),
  
  body('state_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid state ID'),
  
  body('country_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid country ID'),
  
  body('user_pic')
    .optional()
    .isURL()
    .withMessage('User picture must be a valid URL'),
  
  body('gender')
    .optional()
    .isIn(['Male', 'Female', 'Other'])
    .withMessage('Gender must be Male, Female, or Other'),
  
  body('born_date')
    .optional()
    .isISO8601()
    .withMessage('Born date must be a valid date'),
  
  body('sparks_vibe')
    .optional()
    .isArray()
    .withMessage('Sparks vibe must be an array'),
  
  body('Background_color')
    .optional()
    .isString()
    .withMessage('Background color must be a string'),
  
  body('ReferralCode')
    .optional()
    .isString()
    .withMessage('Referral code must be a string'),
  
  body('DOB')
    .optional()
    .isISO8601()
    .withMessage('DOB must be a valid date'),
  
  body('birth_time')
    .optional()
    .isString()
    .withMessage('Birth time must be a string'),
  
  body('birth_location')
    .optional()
    .isString()
    .withMessage('Birth location must be a string'),
  
  body('Relationship_status')
    .optional()
    .isIn(['In a relationship', 'Single', 'Married', 'Engaged', 'Divorced', 'Widow'])
    .withMessage('Relationship status must be one of the valid options'),
  
  body('Analysing')
    .optional()
    .isIn(['Sagittarius', 'Leo', 'Earth', 'Feminine', null])
    .withMessage('Analysing must be one of the valid options'),
  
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
  validateCreateUser,
  validateUpdateUser,
  handleValidationErrors
};
