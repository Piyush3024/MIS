import express from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import { isSuperAdmin, isAdminOrTeacher } from "../middleware/auth.middleware.js";
import {
  createChapter,
  updateChapter,
  deleteChapter,
  getChapters,
  getChapterById,
  getChapterTitles,
  getAllChapters
} from "../controllers/chapterController.js";

const router = express.Router();

// Apply authentication middleware to all routes
router.use(verifyToken);

// Chapter routes
router.post("/subjects/:subjectId/chapters", isAdminOrTeacher, createChapter);
router.put("/chapters/:chapterId", isAdminOrTeacher, updateChapter);
router.delete("/chapters/:chapterId", isAdminOrTeacher, deleteChapter);
router.get("/subjects/:subjectId/chapters", getChapters);
router.get("/chapters/:chapterId", getChapterById);
router.post("/chapters/titles", getChapterTitles);
router.get("/chapters/", getAllChapters);

export default router; 