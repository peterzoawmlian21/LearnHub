// JWT Authentication Middleware
// Validates the Bearer token from Authorization header and attaches user to req

import jwt from "jsonwebtoken";

/**
 * Middleware: verifies JWT and attaches decoded user payload to req.user
 * Usage: add as middleware on protected routes
 */
export const authenticate = (req, res, next) => {
  // Extract token from "Authorization: Bearer <token>" header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    // Verify token signature and expiry using the secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, role }
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

/**
 * Middleware factory: restricts access to specific roles
 * Usage: authorize("ADMIN") or authorize("INSTRUCTOR", "ADMIN")
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ error: "Forbidden: insufficient permissions" });
    }
    next();
  };
};
