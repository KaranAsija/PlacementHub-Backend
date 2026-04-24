const Joi = require("joi");

exports.registerSchema = Joi.object({
  name: Joi.string().min(3).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid("student", "company", "admin").required(),

  // Student optional fields
  college: Joi.string().optional().allow(""),
  course: Joi.string().optional().allow(""),
  year: Joi.number().optional().allow(null, ""),
  phone: Joi.string().optional().allow(""),
  cgpa: Joi.number().optional().allow(null, ""),
  skills: Joi.array().items(Joi.string()).optional(),
  applications: Joi.array().optional(),

  // Company optional fields
  companyName: Joi.string().optional().allow(""),
  industry: Joi.string().optional().allow(""),
  website: Joi.string().optional().allow(""),
  description: Joi.string().optional().allow(""),

  // Admin optional fields
  collegeName: Joi.string().optional().allow(""),
  position: Joi.string().optional().allow("")
});

exports.loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});