const Joi = require('joi');

const createLanguagesValidation = (req, res, next) => {
  const schema = Joi.object({
    emozi: Joi.string().required().trim(),
    Languages: Joi.string().required().trim(),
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

const updateLanguagesValidation = (req, res, next) => {
  const schema = Joi.object({
    Languages_id: Joi.number().required(),
    emozi: Joi.string().optional().trim(),
    Languages: Joi.string().optional().trim(),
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
  createLanguagesValidation,
  updateLanguagesValidation
};
