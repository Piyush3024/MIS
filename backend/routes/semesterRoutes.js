import express from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import { isSuperAdmin } from "../middleware/auth.middleware.js";
import {
  createSemester,
  updateSemester,
  deleteSemester,
  getSemesters,
  getSemesterById,
  upgradeSemester,
  getStudentSemesterInfo,
  getAllSemesters,
  getSemesterTitles,
  getAccessibleSemesters
} from "../controllers/semesterController.js";
import { checkSemesterAccess } from "../middleware/semesterAccess.middleware.js";

const router = express.Router();

// Apply authentication middleware to all routes
// router.use(verifyToken);

// Semester routes
router.post("/courses/:courseId/semesters",verifyToken, isSuperAdmin, createSemester);
router.put("/semesters/:semesterId",verifyToken, isSuperAdmin, updateSemester);
router.delete("/semesters/:semesterId",verifyToken, isSuperAdmin, deleteSemester);
router.get("/courses/:courseId/semesters", getSemesters);
router.get("/semesters/:semesterId", getSemesterById);
router.get("/semesters/", getAllSemesters);
router.post("/titles/", getSemesterTitles);

// Routes for semester management
router.post('/upgrade',verifyToken, isSuperAdmin, upgradeSemester);
router.get('/student/:studentId', getStudentSemesterInfo);
router.get('/student/:studentId/accessible', getAccessibleSemesters);

// Apply semester access check to resource routes
router.use('/resources/:semester', checkSemesterAccess);

export default router; 