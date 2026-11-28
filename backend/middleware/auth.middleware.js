import jwt from "jsonwebtoken";
import User from "../models/User.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// 1. AUTHENTICATION: Verify JWT token and attach user to req.user
const verifyJWT = asyncHandler(async (req, res, next) => {
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "Unauthorized request. Please log in first.");
  }

  // Expired ya tampered token par 500 ki jagah proper 401 bhejna
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new ApiError(401, "Session expired or invalid token. Please log in again.");
  }

  const user = await User.findById(decoded.userId);

  if (!user) {
    throw new ApiError(401, "Invalid token. User no longer exists.");
  }

  if (user.accountStatus !== "active") {
    throw new ApiError(403, "Your account has been suspended. Contact admin.");
  }

  req.user = user;
  next();
});

// 2. AUTHORIZATION: Role-Based Access Control (Student, Creator, Admin)
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, "Unauthorized request. User not authenticated.");
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(
        403,
        `Access denied. Role '${req.user.role}' is not allowed to perform this action.`
      );
    }

    next();
  };
};

export { authorizeRoles, verifyJWT };
