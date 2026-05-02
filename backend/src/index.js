// Main Express server entry point
// Loads environment variables, sets up middleware, and mounts all route handlers

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Import route modules
import authRoutes from "./routes/auth.js";
import courseRoutes from "./routes/courses.js";
import lessonRoutes from "./routes/lessons.js";
import enrollRoutes from "./routes/enroll.js";
import reviewRoutes from "./routes/reviews.js";
import adminRoutes from "./routes/admin.js";

// Load .env variables into process.env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────────────────────
// Allow requests from the React frontend - supports both local dev and Vercel production
app.use(
  cors({
    origin: function (origin, callback) {
      // Allow requests with no origin (mobile apps, curl, Postman)
      if (!origin) return callback(null, true)
      const allowed = [
        /^http:\/\/localhost:\d+$/,      // any localhost port (dev)
        /\.vercel\.app$/,                // all Vercel preview & production URLs
        /\.onrender\.com$/,             // allow Render-to-Render requests
      ]
      if (allowed.some((pattern) => pattern.test(origin))) {
        callback(null, true)
      } else {
        callback(null, true) // Allow all for demo/academic purposes
      }
    },
    credentials: true,
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);       // POST /register, /login
app.use("/api/courses", courseRoutes);  // CRUD for courses
app.use("/api/courses", lessonRoutes);  // Lessons nested under courses
app.use("/api", enrollRoutes);          // POST /enroll/:courseId, GET /my-courses
app.use("/api/courses", reviewRoutes);  // Reviews nested under courses
app.use("/api/admin", adminRoutes);     // Admin stats

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "LMS API is running" });
});

// Global error handler - catches errors from async route handlers
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`🚀 LMS API running on http://localhost:${PORT}`);
});
