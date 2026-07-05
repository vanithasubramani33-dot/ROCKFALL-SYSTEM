// routes/alertRoutes.js
const express = require("express");
const router = express.Router();
const { getAlerts, getActiveAlertCount, acknowledgeAlert, resolveAlert } = require("../controllers/alertController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect);

router.get("/", getAlerts);
router.get("/active/count", getActiveAlertCount);
router.put("/:id/acknowledge", acknowledgeAlert);
router.put("/:id/resolve", authorize("admin"), resolveAlert);

module.exports = router;