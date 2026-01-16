import jwt from "jsonwebtoken";
import { logger } from "../config/logger.js";
import { supabase } from "../config/supabase.js";

export const errorHandler = (err, req, res, next) => {
  logger.error("Error occurred:", {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    error: message,
    statusCode,
    timestamp: new Date().toISOString(),
    path: req.path,
  });
};

export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ error: "Access token required" });
  }

  try {
    // Verify token with Supabase
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data.user) {
      logger.warn("Token verification failed:", { error: error?.message });
      return res.status(403).json({ error: "Invalid or expired token" });
    }

    // Set user info on request
    req.user = {
      id: data.user.id,
      email: data.user.email,
    };

    next();
  } catch (err) {
    logger.warn("Token verification error:", { error: err.message });
    res.status(403).json({ error: "Invalid or expired token" });
  }
};
