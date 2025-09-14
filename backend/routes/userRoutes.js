import express from 'express';
import { 
  createUser,
  deleteUser,
  blockUser, 
  unblockUser, 
  getBlockedUsers, 
  getAllUsers, 
  getAllTeachers, 
  getAllStudents, 
  getAllAdmins, 
  getUserById, 
  getUserByEmail, 
  getUserByUsername,
  updateUser,
  uploadProfilePicture,
  getUserStats
} from '../controllers/userController.js';
import { verifyToken, isSuperAdmin } from '../middleware/auth.middleware.js';
import upload from '../config/multerConfig.js';

const router = express.Router();

// User management routes (super admin only)
router.get('/users', 
  // verifyToken, 
  // isSuperAdmin, 
  getAllUsers);
router.post('/create', 
  // verifyToken,
  //  isSuperAdmin,
    createUser);
router.get('/users/teachers', verifyToken, isSuperAdmin, getAllTeachers);
router.get('/users/students', verifyToken, isSuperAdmin, getAllStudents);
router.get('/users/admins', verifyToken, isSuperAdmin, getAllAdmins);
router.get('/users/blocked', verifyToken, isSuperAdmin, getBlockedUsers);
router.get('/users/stats', verifyToken, isSuperAdmin, getUserStats);

// User lookup routes
router.get('/users/:userId', verifyToken, isSuperAdmin, getUserById);
router.get('/users/email/:email', verifyToken, isSuperAdmin, getUserByEmail);
router.get('/users/username/:username', verifyToken, isSuperAdmin, getUserByUsername);

// User actions
router.put('/users/:userId', verifyToken, updateUser);
// router.put('/users/:userId', verifyToken, isSuperAdmin, updateUser);

router.delete('/users/:userId', verifyToken, isSuperAdmin, deleteUser);
router.post('/users/:userId/block', verifyToken, isSuperAdmin, blockUser);
router.post('/users/:userId/unblock', verifyToken, isSuperAdmin, unblockUser);

// Profile picture upload
router.post('/profile-picture', verifyToken, upload.single('file'), uploadProfilePicture);

export default router; 