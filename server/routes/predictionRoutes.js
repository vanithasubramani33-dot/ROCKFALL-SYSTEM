// routes/predictionRoutes.js
const express = require("express");
const router = express.Router();
const {
  runPredictionHandler,
  getPredictions,
  getLatestPredictions,
  getPredictionById,
} = require("../controllers/predictionController");
const { protect } = require("../middleware/authMiddleware");
const { validate, predictionInputRules } = require("../middleware/validateMiddleware");

router.use(protect);

router.post("/run", predictionInputRules, validate, runPredictionHandler);
router.get("/", getPredictions);
router.get("/latest", getLatestPredictions);
router.get("/:id", getPredictionById);

module.exports = router;