import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { getAllowedOrigins, validateEnv } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { createRateLimiter, securityHeaders } from "./middleware/security.js";
import authRoutes from "./routes/authRoutes.js";
import bookRoutes from "./routes/bookRoutes.js";
import issueRoutes from "./routes/issueRoutes.js";
import reservationRoutes from "./routes/reservationRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import roadmapRoutes from "./routes/roadmapRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import studyCircleRoutes from "./routes/studyCircleRoutes.js";
import p2pRoutes from "./routes/p2pRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

// Load environment variables and fail fast if required config (MONGO_URI, JWT_SECRET, CLIENT_URL) is invalid.
dotenv.config();
validateEnv();

const app = express();
const allowedOrigins = getAllowedOrigins();

// Trust the first reverse proxy (e.g. Render) so req.ip reflects the real client IP for rate limiting.
app.set("trust proxy", 1);
app.use(securityHeaders);
// Only allow requests from configured frontend origins (plus localhost in development).
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true
  })
);
// Raised to 8mb to support base64 Study Notes uploads (enforced at 5 MB raw file size in controller).
app.use(express.json({ limit: "8mb" }));

// Rate limit sensitive endpoints to protect against brute-force logins and AI request spikes.
const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: "Too many authentication attempts. Please wait a few minutes and try again."
});
const aiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 25,
  message: "Too many AI requests. Please wait a moment before sending another message."
});

app.get("/", (req, res) => {
  res.json({ name: "CampusShelf API", status: "running" });
});

app.get("/health", (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  res.status(dbReady ? 200 : 503).json({
    status: dbReady ? "healthy" : "degraded",
    db: dbReady ? "connected" : "disconnected"
  });
});

app.get("/api", (req, res) => {
  res.json({
    name: "CampusShelf API",
    status: "running",
    routes: {
      auth: "/api/auth",
      books: "/api/books",
      issues: "/api/issues",
      reservations: "/api/reservations",
      recommendations: "/api/recommendations/books",
      roadmaps: "/api/roadmaps",
      notifications: "/api/notifications",
      reports: "/api/reports/admin",
      studyCircles: "/api/study-circles",
      p2p: "/api/p2p",
      admin: "/api/admin",
      ai: "/api/ai/chat",
      aiStatus: "/api/ai/status"
    }
  });
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/issues", issueRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/roadmaps", roadmapRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/ai", aiLimiter, aiRoutes);
app.use("/api/study-circles", studyCircleRoutes);
app.use("/api/p2p", p2pRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
