import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import contentRoutes from "./routes/content.routes.js";
// Route Imports
import authRoutes from "./routes/auth.routes.js";
import progressRoutes from "./routes/progress.routes.js";
import quizRoutes from "./routes/quiz.routes.js";
import subjectRoutes from "./routes/subject.routes.js";
import topicRoutes from "./routes/topic.routes.js";
// Error Handling Middleware Imports
import { errorHandler } from "./middleware/error.middleware.js";
import { notFoundHandler } from "./middleware/notFound.middleware.js";
import aiMentorRoutes from "./routes/aiMentor.routes.js";

const app = express();

// 1. Security Headers
app.use(helmet());

// 2. CORS Configuration (Sabhi localhost ports + CLIENT_URL allowed)
app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        origin.startsWith("http://localhost:") ||
        origin === process.env.CLIENT_URL
      ) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

// 3. Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  message: {
    success: false,
    message: "Too many requests from this IP, please try again after 15 minutes.",
  },
});
app.use("/api", limiter);

// 4. Body & Cookie Parsers (Hamesha routes se PEHLE hone chahiye)
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// 5. Health Check Route
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "AI Placement Mentor API is running smoothly!",
    environment: process.env.NODE_ENV,
  });
});

// 6. API v1 Routes (Sabhi parsers aur CORS ke BAAD)
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/subjects", subjectRoutes);
app.use("/api/v1/topics", topicRoutes);
app.use("/api/v1/content", contentRoutes);
app.use("/api/v1/progress", progressRoutes);
app.use("/api/v1/quiz", quizRoutes);
app.use("/api/v1/ai-mentor", aiMentorRoutes);

// 7. 404 Not Found & Centralized Error Handling Middlewares (Sabse AAKHIR mein)
app.use(notFoundHandler);
app.use(errorHandler);

export default app;