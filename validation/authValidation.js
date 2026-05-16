const joi = require("joi");

const registerValidationSchema = joi.object({
  first_name: joi.string().required().trim().min(2).max(50),
  last_name: joi.string().required().trim().min(2).max(50),
  phone: joi.string().required().pattern(/^\+998\d{9}$/),
  password: joi.string().required().min(6),
  role: joi.string().valid("admin", "student"),
});

const loginValidationSchema = joi.object({
  phone: joi.string().allow(''),
  username: joi.string().allow(''),
  password: joi.string().required(),
}).or("phone", "username");

module.exports = {
  registerValidationSchema,
  loginValidationSchema,
};
