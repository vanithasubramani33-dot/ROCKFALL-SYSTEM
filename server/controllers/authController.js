// controllers/authController.js
// -----------------------------------------------------------------------
// Handles user registration, login, and profile retrieval/update.
// Passwords are hashed automatically by the User model's pre-save hook.
// -----------------------------------------------------------------------

const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");
const { logEvent } = require("../utils/logger");

// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, designation, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ success: false, message: "An account with this email already exists" });
  }

  // First-ever registered user becomes admin automatically (convenient for demos);
  // all subsequent registrations default to "user" role.
  const isFirstUser = (await User.countDocuments()) === 0;

  const user = await User.create({
    name,
    email,
    password,
    designation,
    phone,
    role: isFirstUser ? "admin" : "user",
  });

  const token = generateToken(user._id, user.role);

  await logEvent({ action: "USER_REGISTERED", message: `New user registered: ${user.email}`, user: user._id });

  res.status(201).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      designation: user.designation,
      avatarColor: user.avatarColor,
    },
  });
});

// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    await logEvent({ action: "LOGIN_FAILED", level: "warning", message: `Failed login attempt for ${email}` });
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }

  if (!user.isActive) {
    return res.status(403).json({ success: false, message: "This account has been deactivated. Contact an administrator." });
  }

  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user._id, user.role);

  await logEvent({ action: "USER_LOGIN", message: `${user.email} logged in`, user: user._id });

  res.json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      designation: user.designation,
      avatarColor: user.avatarColor,
    },
  });
});

// @route   GET /api/auth/me
// @access  Private
const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// @route   PUT /api/auth/me
// @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, designation, phone, avatarColor } = req.body;

  const user = await User.findById(req.user._id);
  if (name) user.name = name;
  if (designation) user.designation = designation;
  if (phone !== undefined) user.phone = phone;
  if (avatarColor) user.avatarColor = avatarColor;

  await user.save();

  res.json({ success: true, user });
});

// @route   PUT /api/auth/change-password
// @access  Private
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password");
  const isMatch = await user.comparePassword(currentPassword);

  if (!isMatch) {
    return res.status(400).json({ success: false, message: "Current password is incorrect" });
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: "Password updated successfully" });
});

module.exports = { registerUser, loginUser, getProfile, updateProfile, changePassword };