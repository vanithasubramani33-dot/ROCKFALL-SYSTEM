// routes/dashboardRoutes.js
const express = require("express");
const router = express.Router();
const { getDashboardStats, getTrendData } = require("../controllers/dashboardController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/stats", getDashboardStats);
router.get("/trend", getTrendData);

module.exports = router;
