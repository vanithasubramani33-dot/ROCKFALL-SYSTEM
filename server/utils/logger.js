const winston = require('winston');
const path = require('path');

const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'rockfall-api' },
  transports: [
    new winston.transports.File({ filename: path.join(__dirname, '../logs/error.log'), level: 'error' }),
    new winston.transports.File({ filename: path.join(__dirname, '../logs/combined.log') }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.printf(({ level, message, timestamp }) => {
        return `${timestamp} [${level}]: ${message}`;
      })
    ),
  }));
}

// -----------------------------------------------------------------------
// logEvent: persists structured events to the SystemLog collection and
// also emits them through winston so they appear in log files/console.
// Non-blocking — failures are swallowed so logging never breaks routes.
// -----------------------------------------------------------------------
const logEvent = async ({ action = "SYSTEM", level = "info", message = "", user = null, metadata = {} } = {}) => {
  // Winston log
  logger[level] ? logger[level](message) : logger.info(message);

  // Persist to MongoDB (lazy require avoids circular-dependency issues at boot)
  try {
    const SystemLog = require("../models/SystemLog");
    await SystemLog.create({ action, level, message, user: user || undefined, metadata });
  } catch (_) {
    // Non-critical — ignore DB errors so logging never blocks a request
  }
};

module.exports = logger;
module.exports.logEvent = logEvent;
