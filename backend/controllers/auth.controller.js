import User from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateTokenAndSetCookie } from "../utils/generateToken.js";

// @desc    Register a new student or content creator
// @route   POST /api/v1/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, college, branch, graduationYear, targetRole } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, "Name, email, and password are required.");
  }

  if (password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters long.");
  }

  const assignedRole = role === "creator" ? "creator" : "student";

  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  const user = await User.create({
    name,
    email,
    password,
    role: assignedRole,
    profile: {
      college: college || "",
      branch: branch || "",
      graduationYear: graduationYear || undefined,
      targetRole: targetRole || "Software Engineer",
    },
  });

  // HTTP-Only cookie set karna (JSON response mein token nahi bhejenge)
  generateTokenAndSetCookie(res, user._id, user.role);

  const createdUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    profile: user.profile,
    accountStatus: user.accountStatus,
    dailyGoalMinutes: user.dailyGoalMinutes,
  };

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { user: createdUser },
        "Account registered successfully!"
      )
    );
});

// @desc    Login user (Student, Creator, or Admin)
// @route   POST /api/v1/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, "Please provide both email and password.");
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");

  if (!user) {
    throw new ApiError(401, "Invalid email or password.");
  }

  if (user.accountStatus !== "active") {
    throw new ApiError(403, "Your account is suspended. Please contact administrator.");
  }

  const isMatch = await user.isPasswordCorrect(password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password.");
  }

  // HTTP-Only cookie set karna (JSON response mein token nahi bhejenge)
  generateTokenAndSetCookie(res, user._id, user.role);

  const loggedInUser = {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    profile: user.profile,
    accountStatus: user.accountStatus,
    dailyGoalMinutes: user.dailyGoalMinutes,
  };

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { user: loggedInUser },
        `Welcome back, ${user.name}!`
      )
    );
});

// @desc    Logout user & clear cookie
// @route   POST /api/v1/auth/logout
// @access  Private
const logoutUser = asyncHandler(async (req, res) => {
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Logged out successfully."));
});

// @desc    Get currently logged-in user profile
// @route   GET /api/v1/auth/me
// @access  Private
const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, { user: req.user }, "User profile fetched successfully."));
});

export { getCurrentUser, loginUser, logoutUser, registerUser };
