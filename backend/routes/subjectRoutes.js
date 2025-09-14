import express from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import { isSuperAdmin } from "../middleware/auth.middleware.js";
import {
  createSubject,
  updateSubject,
  deleteSubject,
  getSubjects,
  getSubjectById,
  getAllSubjects,
  getSubjectTitles
} from "../controllers/subjectController.js";

const router = express.Router();

// Apply authentication middleware to all routes
// router.use(verifyToken);

// Subject routes
router.post("/semesters/:semesterId/subjects",verifyToken, isSuperAdmin, createSubject);
router.put("/subjects/:subjectId",verifyToken, isSuperAdmin, updateSubject);
router.delete("/subjects/:subjectId",verifyToken, isSuperAdmin, deleteSubject);
router.get("/semesters/:semesterId/subjects", getSubjects);
router.get("/subjects/:subjectId", getSubjectById);
router.get("/subjects/", getAllSubjects);
router.post("/subjects/titles", getSubjectTitles);

export default router; 