const { body, validationResult } = require('express-validator');

// Validation for creating tickets type
const createTicketsTypeValidation = [
    body('emozi')
        .notEmpty()
        .withMessage('Emoji is required')
        .isString()
        .withMessage('Emoji must be a string'),
    
    body('Tickets_type')
        .notEmpty()
        .withMessage('Tickets type is required')
        .isString()
        .withMessage('Tickets type must be a string')
        .isLength({ min: 2, max: 100 })
        .withMessage('Tickets type must be between 2 and 100 characters'),
    
    body('Description')
        .notEmpty()
        .withMessage('Description is required')
        .isString()
        .withMessage('Description must be a string')
        .isLength({ min: 10, max: 500 })
        .withMessage('Description must be between 10 and 500 characters'),
    
    body('expiryDate')
        .notEmpty()
        .withMessage('Expiry date is required')
        .isISO8601()
        .withMessage('Expiry date must be a valid date'),
    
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

// Validation for updating tickets type
const updateTicketsTypeValidation = [
    body('emozi')
        .optional()
        .isString()
        .withMessage('Emoji must be a string'),
    
    body('Tickets_type')
        .optional()
        .isString()
        .withMessage('Tickets type must be a string')
        .isLength({ min: 2, max: 100 })
        .withMessage('Tickets type must be between 2 and 100 characters'),
    
    body('Description')
        .optional()
        .isString()
        .withMessage('Description must be a string')
        .isLength({ min: 10, max: 500 })
        .withMessage('Description must be between 10 and 500 characters'),
    
    body('Status')
        .optional()
        .isBoolean()
        .withMessage('Status must be a boolean'),
    
    body('expiryDate')
        .optional()
        .isISO8601()
        .withMessage('Expiry date must be a valid date'),
    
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
    createTicketsTypeValidation,
    updateTicketsTypeValidation
};
