import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

// Get directory name in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables FIRST before any other imports
dotenv.config({ path: join(__dirname, "../.env") });

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { createClient } from "@supabase/supabase-js";
import jwt from "jsonwebtoken";
import { logger } from "./config/logger.js";
import authRoutes from "./routes/auth.js";
import datasetsRoutes from "./routes/datasets.js";
import usageRoutes from "./routes/usage.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || "development";

// ============ MIDDLEWARE ============
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP",
});

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));
app.use(limiter);

// ============ LOGGING ============
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get("user-agent"),
  });
  next();
});

// ============ HEALTH CHECK ============
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
  });
});

// ============ API ROUTES ============
app.use("/auth", authRoutes);
app.use("/datasets", datasetsRoutes);
app.use("/usage", usageRoutes);

// ============ 404 HANDLER ============
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ============ ERROR HANDLER ============
app.use(errorHandler);

// ============ SERVER START ============
const server = app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT} in ${NODE_ENV} mode`);
  console.log(`🚀 UDEP Backend: http://localhost:${PORT}`);
});

export default app;
