import express from "express";
import rateLimit from "express-rate-limit";
import passport from "passport";
import { PrismaClient } from "@prisma/client";
import { 
  signup, 
  login,
  logout,
  getProfile, 
  refreshToken,
  forgotPassword,
  resetPassword,
  createUser
} from "../controllers/auth.controller.js";
import {authenticateJWT, isSuperAdmin} from "../middleware/auth.middleware.js"
import multer from "multer";
import path from "path";


const prisma = new PrismaClient();
const router = express.Router();

// Rate limiting middleware
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: { success: false, message: 'Too many login attempts. Please try again later.' }
});

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'));
    }
  }
});

// Auth routes
router.post("/signup", limiter, upload.single('image'), signup);
router.post("/login", limiter, login);
router.post("/logout", logout);
router.get("/profile", authenticateJWT, getProfile);
router.post("/refresh-token", refreshToken);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.post("/create-user", authenticateJWT, isSuperAdmin, upload.single('image'), createUser);

// OAuth routes
router.get("/google", passport.authenticate("google", { scope: ["profile", "email"] }));
router.get("/google/callback", passport.authenticate("google", { 
  failureRedirect: `${process.env.CLIENT_URL}/login`,
  session: false
}), (req, res) => {
  const { accessToken, refreshToken, isNewUser } = req.user;
  
  // Set cookies
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 15 * 60 * 1000
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  // Redirect based on whether user is new
  if (isNewUser) {
    res.redirect(`${process.env.CLIENT_URL}/role-selection`);
  } else {
    res.redirect(`${process.env.CLIENT_URL}/`);
  }
});

router.get("/github", passport.authenticate("github", { scope: ["user:email"] }));
router.get("/github/callback", passport.authenticate("github", { 
  failureRedirect: `${process.env.CLIENT_URL}/login`,
  session: false
}), (req, res) => {
  const { accessToken, refreshToken, isNewUser } = req.user;
  
  // Set cookies
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 15 * 60 * 1000
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000
  });

  // Redirect based on whether user is new
  if (isNewUser) {
    res.redirect(`${process.env.CLIENT_URL}/role-selection`);
  } else {
    res.redirect(`${process.env.CLIENT_URL}/`);
  }
});

router.patch('/profile/:userId', authenticateJWT, async (req, res) => {
  try {
    const { userId } = req.params;
    const updateData = req.body;

    // Check if user exists
    const user = await prisma.user.findUnique({ 
      where: { user_id: parseInt(userId) },
      include: { role: true }
    });
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Verify JWT user matches the requested user
    if (req.user.user_id !== parseInt(userId)) {
      return res.status(403).json({ success: false, message: 'Unauthorized' });
    }

    // If updating role_id, validate it
    if (updateData.role_id) {
      if (![2, 3].includes(parseInt(updateData.role_id))) {
        return res.status(400).json({ success: false, message: 'Invalid role_id' });
      }
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { user_id: parseInt(userId) },
      data: updateData,
      include: { role: true },
    });

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
