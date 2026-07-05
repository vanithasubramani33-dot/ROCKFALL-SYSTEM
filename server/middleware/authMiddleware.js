// middleware/authMiddleware.js
// Re-exports from auth.js so routes using either filename work correctly.
const { protect, authorize } = require("./auth");
module.exports = { protect, authorize };
