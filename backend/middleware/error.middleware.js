import { ApiError } from "../utils/ApiError.js";

const errorHandler = (err, req, res, next) => {
  let error = err;

  // Agar error hamara custom ApiError nahi hai, toh use ApiError mein convert karein
  if (!(error instanceof ApiError)) {
    let statusCode = error.statusCode || 500;
    let message = error.message || "Internal Server Error";
    let errors = [];

    // 1. Mongoose Invalid ObjectId Error (CastError)
    if (err.name === "CastError") {
      statusCode = 400;
      message = `Invalid ${err.path}: ${err.value}`;
    }

    // 2. Mongoose Duplicate Key Error (e.g., Email pehle se registered hai)
    if (err.code === 11000) {
      statusCode = 409;
      const field = Object.keys(err.keyValue)[0];
      message = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists. Please use another one.`;
    }

    // 3. Mongoose Schema Validation Error
    if (err.name === "ValidationError") {
      statusCode = 422;
      errors = Object.values(err.errors).map((val) => val.message);
      message = errors[0] || "Validation failed";
    }

    // 4. JWT Invalid Token Error
    if (err.name === "JsonWebTokenError") {
      statusCode = 401;
      message = "Invalid authentication token. Please log in again.";
    }

    // 5. JWT Expired Token Error
    if (err.name === "TokenExpiredError") {
      statusCode = 401;
      message = "Your session has expired. Please log in again.";
    }

    error = new ApiError(statusCode, message, errors, err.stack);
  }

  // Final structured error response
  const response = {
    success: false,
    message: error.message,
    errors: error.errors || [],
    // Stack trace sirf development mode mein dikhayenge, production mein nahi
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  };

  return res.status(error.statusCode).json(response);
};

export { errorHandler };
