// middleware/validateMiddleware.js
// -----------------------------------------------------------------------
// Centralises express-validator rule sets and the validate() runner used
// across all routes. Each rule set is named after the route it protects.
// -----------------------------------------------------------------------

const { body } = require("express-validator");
const { validationResult } = require("express-validator");

// Run collected validation rules and short-circuit with 400 if any fail
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// POST /api/auth/register
const registerRules = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").isEmail().withMessage("A valid email is required").normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters"),
];

// POST /api/auth/login
const loginRules = [
  body("email").isEmail().withMessage("A valid email is required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

// POST /api/predictions/run
const predictionInputRules = [
  body("sensorId").notEmpty().withMessage("sensorId is required"),
  body("rockDisplacement").isNumeric().withMessage("rockDisplacement must be a number"),
  body("groundVibration").isNumeric().withMessage("groundVibration must be a number"),
  body("rainfallLevel").isNumeric().withMessage("rainfallLevel must be a number"),
  body("slopeAngle").isFloat({ min: 0, max: 90 }).withMessage("slopeAngle must be between 0 and 90"),
  body("temperature").isNumeric().withMessage("temperature must be a number"),
];

// POST /api/sensors  (create sensor)
const sensorRules = [
  body("sensorId").trim().notEmpty().withMessage("sensorId is required"),
  body("name").trim().notEmpty().withMessage("Sensor name is required"),
  body("location.zone").trim().notEmpty().withMessage("Zone is required"),
];

module.exports = { validate, registerRules, loginRules, predictionInputRules, sensorRules };
