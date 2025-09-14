import express from "express";
import { verifyToken, isAdminOrTeacher } from "../middleware/auth.middleware.js";
import multer from "multer";
import path from "path";
import {
  uploadStudyMaterial,
  getStudyMaterialsBySubject,
  getStudyMaterialsByChapter,
  getStudyMaterialsByTopic,
  deleteStudyMaterial,
  getAllStudyMaterials,
  updateStudyMaterial,
  getSubjectOnlyMaterials,
  getChapterOnlyMaterials
} from "../controllers/studyMaterialController.js";
import fs from "fs";

const router = express.Router();

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = 'uploads/study_materials';
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'material-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation'
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOC, DOCX, XLS, XLSX, PPT, and PPTX files are allowed.'));
    }
  }
});

// Routes
router.post("/upload", verifyToken, isAdminOrTeacher, upload.single("file"), uploadStudyMaterial);
router.get("/subject/:subject_id", verifyToken, getStudyMaterialsBySubject);
router.get("/chapter/:chapter_id", verifyToken, getStudyMaterialsByChapter);
router.get("/topic/:topic_id", verifyToken, getStudyMaterialsByTopic);
router.delete("/:material_id", verifyToken,isAdminOrTeacher, deleteStudyMaterial);
router.get("/materials", verifyToken, getAllStudyMaterials);
router.put("/materials/:material_id", verifyToken, upload.single("file"), updateStudyMaterial);
router.get('/subject-only/:subject_id', verifyToken, getSubjectOnlyMaterials);
// Add this new route
router.get('/chapter-only/:chapter_id', verifyToken, getChapterOnlyMaterials);
export default router;