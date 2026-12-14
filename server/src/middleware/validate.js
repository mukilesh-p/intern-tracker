const { validationResult } = require('express-validator');

// Runs after express-validator rules. If any rule failed, respond 400 with
// a list of { field, message } so the frontend can show them.
const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors: result.array().map((e) => ({ field: e.path, message: e.msg })),
  });
};

module.exports = validate;
