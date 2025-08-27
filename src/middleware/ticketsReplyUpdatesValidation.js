const { body, validationResult } = require('express-validator');

// Validation for updating reply
const updateReplyValidation = [
    body('ReplyDescription')
        .optional()
        .isString()
        .withMessage('Reply description must be a string')
        .isLength({ min: 5, max: 1000 })
        .withMessage('Reply description must be between 5 and 1000 characters'),
    
    body('Images')
        .optional()
        .isArray()
        .withMessage('Images must be an array'),
    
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

module.exports = {
    updateReplyValidation
};
