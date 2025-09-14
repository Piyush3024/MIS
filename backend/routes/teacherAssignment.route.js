import express from "express";
import { verifyToken, isSuperAdmin, isAdmin } from "../middleware/auth.middleware.js";
import {
  assignSubjectsToTeacher,
  removeSubjectFromTeacher,
  getTeacherAssignments,
  getSubjectTeachers,
  getAllAssignments,
  getAvailableSubjectsForTeacher,
  getAvailableTeachersForSubject,
  bulkAssignTeachersToSubjects
} from "../controllers/teacherAssigment.controller.js";

const router = express.Router();

// Apply authentication to all routes
router.use(verifyToken);

// Assignment management routes (Admin only)
router.post("/assign", isSuperAdmin, assignSubjectsToTeacher);
router.delete("/remove/:teacher_id/:subject_id", isSuperAdmin, removeSubjectFromTeacher);
router.post("/bulk-assign", isSuperAdmin, bulkAssignTeachersToSubjects);

// View routes
router.get("/teacher/:teacher_id", getTeacherAssignments); // Teachers can view their own assignments
router.get("/subject/:subject_id", getSubjectTeachers); // Anyone can view subject teachers
router.get("/all", isSuperAdmin, getAllAssignments); // Admin view of all assignments

// Helper routes for assignment UI
router.get("/available-subjects/:teacher_id", isSuperAdmin, getAvailableSubjectsForTeacher);
router.get("/available-teachers/:subject_id", isSuperAdmin, getAvailableTeachersForSubject);

export default router;