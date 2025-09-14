import express from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import { isSuperAdmin } from "../middleware/auth.middleware.js";
import { uploadSingle } from "../config/multerConfig.js";
import {
  createCourse,
  updateCourse,
  deleteCourse,
  getAllCourses,
  getCourseById,
  getCourseTitles
} from "../controllers/courseController.js";

const router = express.Router();

// Apply authentication middleware to all routes


// Course routes
router.post("/", verifyToken, isSuperAdmin, uploadSingle, createCourse);
router.put("/:courseId",verifyToken, isSuperAdmin, uploadSingle, updateCourse);
router.delete("/:courseId",verifyToken, isSuperAdmin, deleteCourse);
router.get("/", getAllCourses);
router.get("/:courseId", getCourseById);
// router.get("/:courseId",verifyToken, getCourseById);
router.post("/titles",verifyToken, getCourseTitles);

export default router; 