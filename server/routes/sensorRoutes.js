// routes/sensorRoutes.js
const express = require("express");
const router = express.Router();
const {
  getSensors,
  getSensorById,
  createSensor,
  updateSensor,
  deleteSensor,
  submitReading,
  getSensorHistory,
} = require("../controllers/sensorController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { validate, sensorRules } = require("../middleware/validateMiddleware");

router.use(protect); // every sensor route requires authentication

router.get("/", getSensors);
router.get("/:id", getSensorById);
router.get("/history/:sensorId", getSensorHistory);
router.post("/", authorize("admin"), sensorRules, validate, createSensor);
router.put("/:id", authorize("admin"), updateSensor);
router.delete("/:id", authorize("admin"), deleteSensor);
router.post("/:id/reading", submitReading);

module.exports = router;