// routes/authRoutes.js
const express = require("express");
const router = express.Router();
const { registerUser, loginUser, getProfile, updateProfile, changePassword } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { validate, registerRules, loginRules } = require("../middleware/validateMiddleware");

router.post("/register", registerRules, validate, registerUser);
router.post("/login", loginRules, validate, loginUser);
router.get("/me", protect, getProfile);
router.put("/me", protect, updateProfile);
router.put("/change-password", protect, changePassword);

module.exports = router;