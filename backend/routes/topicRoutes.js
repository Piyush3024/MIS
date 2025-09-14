import express from "express";
import {
  createTopic,
  updateTopic,
  deleteTopic,
  getTopics,
  getTopicById,
  getAllTopics,
} from "../controllers/topicController.js";
import {
  verifyToken,
  isAdminOrTeacher,
} from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(verifyToken);
// Create topic (super admin and teacher)
router.post(
  "/chapters/:chapterId/topics",
  isAdminOrTeacher,

  createTopic
);

// Update topic (super admin and teacher)
router.put("/topics/:topicId", isAdminOrTeacher, updateTopic);

// Delete topic (super admin and teacher)
router.delete("/topics/:topicId", isAdminOrTeacher, deleteTopic);

// Get all topics for a chapter (all authenticated users)
router.get(
  "/chapters/:chapterId/topics",

  getTopics
);

// Get topic by ID (all authenticated users)
router.get("/topics/:topicId", getTopicById);

// Get all topics (super admin and teacher)
router.get("/topics", isAdminOrTeacher, getAllTopics);

export default router;
