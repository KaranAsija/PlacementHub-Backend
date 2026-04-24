const Joi = require("joi");

exports.jobSchema = Joi.object({
  title: Joi.string().min(3).required(),
  description: Joi.string().min(10).required(),
  location: Joi.string().required(),
  salary: Joi.string().required(),
  deadline: Joi.date().required(),
  type: Joi.string().valid("internship", "full-time").optional(),
  duration: Joi.string().optional().allow(""),
  requirements: Joi.array().items(Joi.string()).optional(),
  companyName: Joi.string().optional()
});