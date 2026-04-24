const Joi = require("joi");

exports.applicationSchema = Joi.object({
  jobId: Joi.string().required()
});