const { body, validationResult } = require('express-validator');

// Validation for creating ticket
const createTicketValidation = [
    body('Tickets_type_id')
        .notEmpty()
        .withMessage('Tickets type ID is required')
        .isNumeric()
        .withMessage('Tickets type ID must be a valid number'),
    
    body('Description')
        .notEmpty()
        .withMessage('Description is required')
        .isString()
        .withMessage('Description must be a string')
        .isLength({ min: 10, max: 1000 })
        .withMessage('Description must be between 10 and 1000 characters'),
    
    body('Images')
        .optional()
        .isArray()
        .withMessage('Images must be an array'),
    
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

// Validation for updating ticket
const updateTicketValidation = [
    body('Tickets_type_id')
        .optional()
        .isNumeric()
        .withMessage('Tickets type ID must be a valid number'),
    
    body('Description')
        .optional()
        .isString()
        .withMessage('Description must be a string')
        .isLength({ min: 10, max: 1000 })
        .withMessage('Description must be between 10 and 1000 characters'),
    
    body('Images')
        .optional()
        .isArray()
        .withMessage('Images must be an array'),
    
    body('IsAssigned')
        .optional()
        .isNumeric()
        .withMessage('IsAssigned must be a valid number'),
    
    body('LastReply')
        .optional()
        .isString()
        .withMessage('LastReply must be a string'),
    
    body('Tickets_Status')
        .optional()
        .isIn(['panding', 'process', 'close', 'open', 'done'])
        .withMessage('Tickets status must be one of: panding, process, close, open, done'),
    
    body('Status')
        .optional()
        .isBoolean()
        .withMessage('Status must be a boolean'),
    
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

// Validation for replying to ticket
const replyTicketValidation = [
    body('Tickets_id')
        .notEmpty()
        .withMessage('Tickets ID is required')
        .isNumeric()
        .withMessage('Tickets ID must be a valid number'),
    
    body('ReplyDescription')
        .notEmpty()
        .withMessage('Reply description is required')
        .isString()
        .withMessage('Reply description must be a string')
        .isLength({ min: 5, max: 1000 })
        .withMessage('Reply description must be between 5 and 1000 characters'),
    
    body('Images')
        .optional()
        .isArray()
        .withMessage('Images must be an array'),
    
    body('Tickets_Status')
        .notEmpty()
        .withMessage('Tickets status is required')
        .isIn(['panding', 'process', 'close', 'open', 'done'])
        .withMessage('Tickets status must be one of: panding, process, close, open, done'),
    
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
    createTicketValidation,
    updateTicketValidation,
    replyTicketValidation
};
