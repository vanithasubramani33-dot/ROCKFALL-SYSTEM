// routes/userRoutes.js
const express = require("express");
const router = express.Router();
const { getUsers, getUserById, updateUserRole, toggleUserStatus, deleteUser } = require("../controllers/userController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.use(protect, authorize("admin")); // entire router is admin-only

router.get("/", getUsers);
router.get("/:id", getUserById);
router.put("/:id/role", updateUserRole);
router.put("/:id/status", toggleUserStatus);
router.delete("/:id", deleteUser);

module.exports = router;
