const { body, validationResult } = require('express-validator');

// Validation rules for creating a chat question with answer map user
const validateCreateChatQuestionWithAnswerMapUser = [
  body('Question_id')
    .notEmpty()
    .withMessage('Question ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid question ID'),
  
  body('Chat_Question_with_Answer_id')
    .notEmpty()
    .withMessage('Chat Question with Answer ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid chat question with answer ID'),
  
  body('For_user_id')
    .notEmpty()
    .withMessage('For User ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
  body('For_Chat_id')
    .trim()
    .notEmpty()
    .withMessage('For Chat ID is required')
    .isLength({ min: 1, max: 100 })
    .withMessage('For Chat ID must be between 1 and 100 characters'),
  
  body('Status')
    .optional()
    .isBoolean()
    .withMessage('Status must be a boolean value'),
];

// Validation rules for updating a chat question with answer map user
const validateUpdateChatQuestionWithAnswerMapUser = [
  body('id')
    .notEmpty()
    .withMessage('Question with Answer Map User ID is required')
    .custom((value) => {
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid question with answer map user ID'),
  
  body('Question_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid question ID'),
  
  body('Chat_Question_with_Answer_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid chat question with answer ID'),
  
  body('For_user_id')
    .optional()
    .custom((value) => {
      if (value === undefined || value === null || value === '') return true;
      const num = Number(value);
      return !isNaN(num) && num > 0;
    })
    .withMessage('Please provide a valid user ID'),
  
  body('For_Chat_id')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('For Chat ID must be between 1 and 100 characters'),
  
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
  validateCreateChatQuestionWithAnswerMapUser,
  validateUpdateChatQuestionWithAnswerMapUser,
  handleValidationErrors
};
