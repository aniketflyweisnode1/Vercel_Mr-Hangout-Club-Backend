const Joi = require('joi');

const createBlockedUserValidation = (req, res, next) => {
  const schema = Joi.object({
    Blocked_user_id: Joi.number().required(),
    Description: Joi.string().optional().allow(null, '').trim()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }
  next();
};

const updateBlockedUserValidation = (req, res, next) => {
  const schema = Joi.object({
    Blocked_id: Joi.number().required(),
    Blocked_user_id: Joi.number().optional(),
    Description: Joi.string().optional().allow(null, '').trim()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }
  next();
};

const blockUnblockUserValidation = (req, res, next) => {
  const schema = Joi.object({
    Blocked_user_id: Joi.number().required(),
    Blocked_Status: Joi.boolean().required()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }
  next();
};

module.exports = {
  createBlockedUserValidation,
  updateBlockedUserValidation,
  blockUnblockUserValidation
};
