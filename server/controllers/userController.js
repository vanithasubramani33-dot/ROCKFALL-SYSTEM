// controllers/userController.js
// -----------------------------------------------------------------------
// Admin-only endpoints for managing users (the Admin Control Panel).
// -----------------------------------------------------------------------

const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const { logEvent } = require("../utils/logger");

// @route   GET /api/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ success: true, count: users.length, users });
});

// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });
  res.json({ success: true, user });
});

// @route   PUT /api/users/:id/role
// @access  Private/Admin
const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!["admin", "user"].includes(role)) {
    return res.status(400).json({ success: false, message: "Role must be 'admin' or 'user'" });
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  await logEvent({ action: "USER_ROLE_UPDATED", message: `${user.email} role changed to ${role}`, user: req.user._id });

  res.json({ success: true, user });
});

// @route   PUT /api/users/:id/status
// @access  Private/Admin
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  user.isActive = !user.isActive;
  await user.save();

  await logEvent({
    action: "USER_STATUS_TOGGLED",
    level: "warning",
    message: `${user.email} ${user.isActive ? "activated" : "deactivated"}`,
    user: req.user._id,
  });

  res.json({ success: true, user });
});

// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  await logEvent({ action: "USER_DELETED", level: "warning", message: `${user.email} deleted`, user: req.user._id });

  res.json({ success: true, message: "User deleted successfully" });
});

module.exports = { getUsers, getUserById, updateUserRole, toggleUserStatus, deleteUser };
