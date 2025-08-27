const Joi = require('joi');

const createInterestTagsValidation = (req, res, next) => {
  const schema = Joi.object({
    Interest_Name: Joi.string().required().trim(),
    emozi: Joi.string().required().trim(),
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

const updateInterestTagsValidation = (req, res, next) => {
  const schema = Joi.object({
    Interest_Tags_id: Joi.number().required(),
    Interest_Name: Joi.string().optional().trim(),
    emozi: Joi.string().optional().trim(),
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

module.exports = {
  createInterestTagsValidation,
  updateInterestTagsValidation
};
