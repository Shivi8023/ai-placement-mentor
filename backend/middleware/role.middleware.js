import { ApiError } from "../utils/ApiError.js";

// Allowed roles pass karein, jaise: authorizeRoles("admin") ya authorizeRoles("creator", "admin")
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      throw new ApiError(
        403,
        `Access Denied: Role '${req.user?.role || "unknown"}' is not authorized to access this resource.`
      );
    }
    next();
  };
};

export { authorizeRoles };
