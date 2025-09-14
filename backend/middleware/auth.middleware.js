import jwt from "jsonwebtoken";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Middleware to verify access token and attach user to request
export const verifyToken = async (req, res, next) => {
  try {
    const accessToken = req.cookies.accessToken;
    if (!accessToken) {
      return res.status(401).json({
        success: false,
        message: "Access token not found",
      });
    }

    const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);
    const user = await prisma.user.findUnique({
      where: { user_id: decoded.userId },
      include: {
        role: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if user is blocked
    if (user.is_blocked) {
      // If block duration has expired, unblock the user
      if (user.blocked_until && new Date() > user.blocked_until) {
        await prisma.user.update({
          where: { user_id: user.user_id },
          data: {
            is_blocked: false,
            blocked_until: null,
          },
        });
      } else {
        // Clear tokens and force logout
        res.clearCookie("accessToken");
        res.clearCookie("refreshToken");

        return res.status(403).json({
          success: false,
          message: "Your account is temporarily blocked",
          blocked_until: user.blocked_until,
          forceLogout: true,
        });
      }
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Token verification error:", error);
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// Middleware to check if user is super admin
export const isSuperAdmin = (req, res, next) => {
  if (!req.user || !req.user.role || req.user.role.name !== "ADMIN") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Super admin role required.",
    });
  }
  next();
};

// Middleware to check if user is teacher
export const isTeacher = (req, res, next) => {
  if (
    !req.user ||
    (req.user.role.name !== "teacher" && req.user.role.name !== "Admin")
  ) {
    return res.status(403).json({
      success: false,
      message: "Access denied. Teacher privileges required.",
    });
  }
  next();
};

// Middleware to check if user is student
export const isStudent = (req, res, next) => {
  if (
    !req.user ||
    !["student", "teacher", "Admin"].includes(req.user.role.name)
  ) {
    return res.status(403).json({
      success: false,
      message: "Access denied. Student privileges required.",
    });
  }
  next();
};

// Middleware to check if user is admin
export const isAdmin = (req, res, next) => {
  if (!req.user || req.user.role.name !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied. Admin privileges required.",
    });
  }
  next();
};

export const adminRoute = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    return res.json({ message: "Access Denied- Admin Only" });
  }
};

export const isAdminOrTeacher = async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { user_id: req.user.user_id },
            include: {
                role: true
            }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        // Check if user is either admin or teacher (case-insensitive)
        if (user.role.name.toLowerCase() === "admin" || user.role.name.toLowerCase() === "teacher") {
            next();
        } else {
            return res.status(403).json({
                success: false,
                message: "Access denied. Only admins and teachers can perform this action."
            });
        }
    } catch (error) {
        console.error("Error in isAdminOrTeacher middleware:", error);
        return res.status(500).json({
            success: false,
            message: "Error checking user role"
        });
    }
};

export const authenticateJWT = async (req, res, next) => {
  const token = req.cookies.accessToken;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token missing' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
    
    // Debug: Log the decoded token to see what properties it contains
    console.log('Decoded JWT token:', decoded);
    
    // Try different possible property names for user ID
    const userId = decoded.userId || decoded.id || decoded.user_id || decoded.sub;
    
    if (!userId) {
      console.log('No user ID found in token. Available properties:', Object.keys(decoded));
      return res.status(401).json({ 
        success: false, 
        message: 'User ID not found in token' 
      });
    }

    const user = await prisma.user.findUnique({
      where: { user_id: parseInt(userId) }, // Ensure it's a number
      include: {
        role: true
      }
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('JWT Authentication error:', error);
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};