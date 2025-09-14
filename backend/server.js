import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { PrismaClient } from '@prisma/client';
import { mkdirSync } from "fs";
import session from "express-session";
import passport from "passport";
import './lib/passport-config.js'; 

// Import routes
import authRoutes from "./routes/auth.route.js";
import courseRoutes from "./routes/courseRoutes.js";
import semesterRoutes from "./routes/semesterRoutes.js";
import subjectRoutes from "./routes/subjectRoutes.js";
import chapterRoutes from "./routes/chapterRoutes.js";
import topicRoutes from "./routes/topicRoutes.js";
import studyMaterialRoutes from "./routes/studyMaterialRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import enrollmentRoutes from "./routes/enrollmentRoutes.js";
import materialTypeRoutes from "./routes/materialTypeRoutes.js";
import fileRoutes from "./routes/fileRoutes.js";
import teacherAssignmentRoutes from "./routes/teacherAssignment.route.js";
import roleRoutes from "./routes/role.route.js";

// Load environment variables
dotenv.config();

// ES Module dirname configuration
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5000;

// Get the root directory path (one level up from backend)
const rootDir = join(__dirname, '..');

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));
app.use(passport.initialize());
app.use(passport.session());

// Serve static files from uploads directory
app.use("/uploads", express.static(join(rootDir, "uploads")));
app.use("/uploads/courses", express.static(join(rootDir, "uploads/courses")));
app.use("/uploads/courses/images", express.static(join(rootDir, "uploads/courses/images")));

// Create uploads directory if it doesn't exist
try {
  mkdirSync(join(rootDir, "uploads"), { recursive: true });
  mkdirSync(join(rootDir, "uploads/courses"), { recursive: true });
  mkdirSync(join(rootDir, "uploads/courses/images"), { recursive: true });
} catch (err) {
  if (err.code !== "EEXIST") {
    console.error("Error creating uploads directory:", err);
  }
}

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/semesters", semesterRoutes);
app.use("/api/enrollments", enrollmentRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/chapters", chapterRoutes);
app.use("/api/topics", topicRoutes);
app.use("/api/materials", studyMaterialRoutes);
app.use("/api/material-types", materialTypeRoutes);
app.use("/api/files", fileRoutes);
app.use("/api/assignments", teacherAssignmentRoutes);
app.use("/api/roles", roleRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: process.env.NODE_ENV === "development" ? err.message : "Internal server error"
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});


// Start server
async function startServer() {
  try {
    await prisma.$connect();
    console.log('Database connection has been established successfully.');
    
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
}

startServer();