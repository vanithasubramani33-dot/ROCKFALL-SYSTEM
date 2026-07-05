// app.js
// -----------------------------------------------------------------------
// Main entry point for the Rockfall Prediction API server.
// Sets up middleware, connects to MongoDB, mounts all route modules,
// and starts the HTTP server.
// -----------------------------------------------------------------------

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");
const notFound = (req, res) => res.status(404).json({ success: false, message: `Route not found: ${req.originalUrl}` });

// Route modules
const authRoutes = require("./routes/authRoutes");
const sensorRoutes = require("./routes/sensorRoutes");
const predictionRoutes = require("./routes/predictionRoutes");
const alertRoutes = require("./routes/alertRoutes");
const reportRoutes = require("./routes/reportRoutes");
const userRoutes = require("./routes/userRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

// ---------------------------------------------------------------------
// Connect to MongoDB
// ---------------------------------------------------------------------
connectDB();

// ---------------------------------------------------------------------
// Global middleware
// ---------------------------------------------------------------------
app.use(helmet()); // sets secure HTTP headers
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev")); // request logging in development
}

// Basic rate limiting to slow down brute-force / abusive request patterns
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 500, // generous limit suitable for a live monitoring dashboard
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later." },
});
app.use("/api", apiLimiter);

// ---------------------------------------------------------------------
// Health check
// ---------------------------------------------------------------------
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Rockfall Prediction API is running", timestamp: new Date().toISOString() });
});

// ---------------------------------------------------------------------
// Mount routes
// ---------------------------------------------------------------------
app.use("/api/auth", authRoutes);
app.use("/api/sensors", sensorRoutes);
app.use("/api/predictions", predictionRoutes);
app.use("/api/alerts", alertRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/users", userRoutes);
app.use("/api/dashboard", dashboardRoutes);

// ---------------------------------------------------------------------
// Error handling (must be last)
// ---------------------------------------------------------------------
app.use(notFound);
app.use(errorHandler);

// ---------------------------------------------------------------------
// Start server
// ---------------------------------------------------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Rockfall Prediction API server running on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
});

module.exports = app;