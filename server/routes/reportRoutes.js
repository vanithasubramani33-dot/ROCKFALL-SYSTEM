// routes/reportRoutes.js
const express = require("express");
const router = express.Router();
const { generateReport, getReports, getReportById, deleteReport } = require("../controllers/reportController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect);

router.post("/generate", generateReport);
router.get("/", getReports);
router.get("/:id", getReportById);
router.delete("/:id", authorize("admin"), deleteReport);

module.exports = router;