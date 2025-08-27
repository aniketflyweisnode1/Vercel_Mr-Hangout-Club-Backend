const { body, validationResult } = require('express-validator');

// Validation rules for creating a chat question with answer
const validateCreateChatQuestionWithAnswer = [
  body('Question_id')
    .notEmpty()
    .withMessage('Question ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid question ID'),
  
  body('Answer_text')
    .trim()
    .notEmpty()
    .withMessage('Answer text is required')
    .isLength({ min: 5, max: 1000 })
    .withMessage('Answer text must be between 5 and 1000 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),
];

// Validation rules for updating a chat question with answer
const validateUpdateChatQuestionWithAnswer = [
  body('id')
    .notEmpty()
    .withMessage('Question Answer ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid question answer ID'),
  
  body('Question_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid question ID'),
  
  body('Answer_text')
    .optional()
    .trim()
    .isLength({ min: 5, max: 1000 })
    .withMessage('Answer text must be between 5 and 1000 characters'),
  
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
  validateCreateChatQuestionWithAnswer,
  validateUpdateChatQuestionWithAnswer,
  handleValidationErrors
};
