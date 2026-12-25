import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { getJwtSecret } from "../config/env.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Verifies the Bearer JWT from the Authorization header and attaches the user to req.user.
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  // Decode and verify token signature/expiration using JWT_SECRET.
  const decoded = jwt.verify(token, getJwtSecret());
  // Re-fetch user without password and block deactivated accounts even if their token is still valid.
  const user = await User.findById(decoded.id).select("-password");
  if (!user || !user.isActive) {
    return res.status(401).json({ message: "User not found or inactive" });
  }

  req.user = user;
  next();
});

// Role-Based Access Control (RBAC): restricts a route to the specified roles (e.g. "admin").
export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "You do not have permission for this action" });
  }
  next();
};
