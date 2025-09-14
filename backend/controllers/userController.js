import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const updateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { username, email, full_name, phone, image, role_id } =
      req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { user_id: parseInt(userId) },
      include: {
        role: true,

      },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // If updating username or email, check for uniqueness
    if (username && username !== existingUser.username) {
      const usernameExists = await prisma.user.findUnique({
        where: { username },
      });
      if (usernameExists) {
        return res.status(400).json({
          success: false,
          message: "Username already taken",
        });
      }
    }

    if (email && email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email },
      });
      if (emailExists) {
        return res.status(400).json({
          success: false,
          message: "Email already registered",
        });
      }
    }

    // If updating area, check if it exists

    if (role_id) {
      const roleExists = await prisma.role.findUnique({
        where: { role_id: parseInt(role_id) },
      });
      if (!roleExists) {
        return res.status(400).json({
          success: false,
          message: "Role not found",
        });
      }
    }

    // Don't allow updating super_admin user by other users
    if (
      existingUser.role.name === "super_admin" &&
      (!req.user || req.user.role.name !== "super_admin")
    ) {
      return res.status(403).json({
        success: false,
        message: "Super admin users can only be updated by other super admins",
      });
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { user_id: parseInt(userId) },
      data: {
        ...(username && { username }),
        ...(email && { email }),
        ...(full_name && { full_name }),
        ...(phone && { phone }),
        ...(image && { image }),
        ...(role_id && { role_id: parseInt(role_id) }),
      },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        image: true,
        email_verified: true,
        phone_verified: true,
        is_blocked: true,
        blocked_until: true,
        created_at: true,
        role: {
          select: {
            name: true,
          },
        },

      }
    });

    // If email is updated, set email_verified to false
    if (email && email !== existingUser.email) {
      await prisma.user.update({
        where: { user_id: parseInt(userId) },
        data: { email_verified: false },
      });
    }

    res.json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Error in updateUser:", error);
    res.status(500).json({
      success: false,
      message: "Error updating user",
      error: error.message,
    });
  }
};

export const createUser = async (req, res) => {
  try {
    const { username, email, full_name, phone, image, role_id } = req.body;

    // Required fields check
    if (!username || !email || !role_id) {
      return res.status(400).json({
        success: false,
        message: "Username, email, and role are required",
      });
    }

    // Check if username already exists
    const existingUsername = await prisma.user.findUnique({
      where: { username },
    });
    if (existingUsername) {
      return res.status(400).json({
        success: false,
        message: "Username already taken",
      });
    }

    // Check if email already exists
    const existingEmail = await prisma.user.findUnique({
      where: { email },
    });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: "Email already registered",
      });
    }

    // Check if role exists
    const roleExists = await prisma.role.findUnique({
      where: { role_id: parseInt(role_id) },
    });
    if (!roleExists) {
      return res.status(400).json({
        success: false,
        message: "Role not found",
      });
    }

    // Hash password before saving
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = await prisma.user.create({
      data: {
        username,
        email,
        full_name,
        phone,
        image,
        role_id: parseInt(role_id),
      },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        image: true,
        is_blocked: true,
        blocked_until: true,
        created_at: true,
        role: {
          select: { name: true },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: newUser,
    });
  } catch (error) {
    console.error("Error in createUser:", error);
    res.status(500).json({
      success: false,
      message: "Error creating user",
      error: error.message,
    });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const parsedUserId = parseInt(userId);

    // Begin transaction to ensure all operations complete or none do
    await prisma.$transaction(async (prisma) => {
      // First, delete any enrollment records
      await prisma.enrollment.deleteMany({
        where: { student_id: parsedUserId },
      });

      // Delete user's study materials
      await prisma.studymaterial.deleteMany({
        where: { user_id: parsedUserId },
      });

      // Delete user's subjects connections
      await prisma.Subject.deleteMany({
        where: { created_by: parsedUserId },
      });

      // Delete user's chapters connections
      await prisma.chapter.deleteMany({
        where: { created_by: parsedUserId },
      });

      // Delete user's topics connections
      await prisma.topic.deleteMany({
        where: { created_by: parsedUserId },
      });

      // Finally, delete the user
      await prisma.user.delete({
        where: { user_id: parsedUserId },
      });
    });

    res.json({
      success: true,
      message: "User and all related records deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteUser controller:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting user and related records",
      error: error.message,
    });
  }
};

export const blockUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { blockDuration } = req.body; // e.g., "7days"

    // Check if the user exists
    const user = await prisma.user.findUnique({
      where: { user_id: parseInt(userId) },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Calculate the blocked_until date
    let blockedUntil;
    if (blockDuration === "7days") {
      blockedUntil = new Date();
      blockedUntil.setDate(blockedUntil.getDate() + 7); // Add 7 days
    } else if (blockDuration === "30days") {
      blockedUntil = new Date();
      blockedUntil.setDate(blockedUntil.getDate() + 30); // Add 30 days
    } else if (blockDuration === "permanent") {
      blockedUntil = null; // Permanent block
    } else {
      return res.status(400).json({
        success: false,
        message: "Invalid block duration",
      });
    }

    // Update the user's block status
    const updatedUser = await prisma.user.update({
      where: { user_id: parseInt(userId) },
      data: {
        is_blocked: true,
        blocked_until: blockedUntil,
      },
    });

    res.json({
      success: true,
      message: `User blocked successfully until ${blockedUntil ? blockedUntil.toISOString() : "permanently"
        }`,
      data: {
        user_id: updatedUser.user_id,
        username: updatedUser.username,
        is_blocked: updatedUser.is_blocked,
        blocked_until: updatedUser.blocked_until,
      },
    });
  } catch (error) {
    console.error("Error in blockUser:", error);
    res.status(500).json({
      success: false,
      message: "Error blocking user",
      error: error.message,
    });
  }
};

// Unblock a user
export const unblockUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if the user exists
    const user = await prisma.user.findUnique({
      where: { user_id: parseInt(userId) },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update user's block status
    const updatedUser = await prisma.user.update({
      where: { user_id: parseInt(userId) },
      data: {
        is_blocked: false,
        blocked_until: null,
      },
    });

    res.json({
      success: true,
      message: "User unblocked successfully",
      data: {
        user_id: updatedUser.user_id,
        username: updatedUser.username,
        is_blocked: updatedUser.is_blocked,
      },
    });
  } catch (error) {
    console.error("Error in unblockUser:", error);
    res.status(500).json({
      success: false,
      message: "Error unblocking user",
      error: error.message,
    });
  }
};

// Get blocked users
export const getBlockedUsers = async (req, res) => {
  try {
    const blockedUsers = await prisma.user.findMany({
      where: {
        is_blocked: true,
      },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        blocked_until: true,
        image: true,
        role: {
          select: {
            name: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: blockedUsers,
    });
  } catch (error) {
    console.error("Error in getBlockedUsers:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching blocked users",
      error: error.message,
    });
  }
};

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        phone_verified: true,
        is_blocked: true,
        blocked_until: true,
        created_at: true,
        image: true,
        role: {
          select: {
            name: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: users,
    });
  } catch (error) {
    console.error("Error in getAllUsers:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching users",
      error: error.message,
    });
  }
};

// Get all teachers
export const getAllTeachers = async (req, res) => {
  try {
    const teachers = await prisma.user.findMany({
      where: {
        role: {
          name: "teacher",
        },
      },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        email_verified: true,
        is_blocked: true,
        blocked_until: true,
        created_at: true,
        image: true,
        role: {
          select: {
            name: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: teachers,
    });
  } catch (error) {
    console.error("Error in getAllTeachers:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching teachers",
      error: error.message,
    });
  }
};

// Get all students
export const getAllStudents = async (req, res) => {
  try {
    const students = await prisma.user.findMany({
      where: {
        role: {
          name: "student",
        },
      },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        email_verified: true,
        is_blocked: true,
        blocked_until: true,
        created_at: true,
        image: true,
        role: {
          select: {
            name: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: students,
    });
  } catch (error) {
    console.error("Error in getAllStudents:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching students",
      error: error.message,
    });
  }
};

// Get all admins
export const getAllAdmins = async (req, res) => {
  try {
    const admins = await prisma.user.findMany({
      where: {
        role: {
          name: "admin",
        },
      },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        email_verified: true,
        is_blocked: true,
        blocked_until: true,
        created_at: true,
        image: true,
        role: {
          select: {
            name: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: admins,
    });
  } catch (error) {
    console.error("Error in getAllAdmins:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching admins",
      error: error.message,
    });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await prisma.user.findUnique({
      where: {
        user_id: parseInt(userId),
      },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        email_verified: true,
        phone_verified: true,
        is_blocked: true,
        blocked_until: true,
        created_at: true,
        image: true,
        role: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Error in getUserById:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching user",
      error: error.message,
    });
  }
};

export const getUserByEmail = async (req, res) => {
  try {
    const { email } = req.params;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        email: email,
      },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        email_verified: true,
        phone_verified: true,
        is_blocked: true,
        blocked_until: true,
        created_at: true,
        image: true,
        role: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Error in getUserByEmail:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching user",
      error: error.message,
    });
  }
};

// Get user by username
export const getUserByUsername = async (req, res) => {
  try {
    const { username } = req.params;

    if (!username) {
      return res.status(400).json({
        success: false,
        message: "Username is required",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        username: username,
      },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        email_verified: true,
        phone_verified: true,
        is_blocked: true,
        blocked_until: true,
        created_at: true,
        image: true,
        role: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Error in getUserByUsername:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching user",
      error: error.message,
    });
  }
};

// Upload profile picture
export const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
    }

    const userId = req.user.user_id;
    const fileData = {
      filename: req.file.filename,
      path: req.file.path
    };

    // Update user's profile picture
    const updatedUser = await prisma.user.update({
      where: { user_id: userId },
      data: {
        profile_picture: fileData.path
      }
    });

    res.status(200).json({
      success: true,
      message: "Profile picture updated successfully",
      data: {
        profile_picture: fileData.path
      }
    });
  } catch (error) {
    console.error("Error uploading profile picture:", error);
    res.status(500).json({
      success: false,
      message: "Error uploading profile picture"
    });
  }
};

// Get user statistics
export const getUserStats = async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const activeUsers = await prisma.user.count({
      where: {
        is_blocked: false
      }
    });
    const blockedUsers = await prisma.user.count({
      where: {
        is_blocked: true
      }
    });
    const newUsers = await prisma.user.count({
      where: {
        created_at: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
        }
      }
    });

    res.json({
      success: true,
      data: {
        total: totalUsers,
        active: activeUsers,
        blocked: blockedUsers,
        new: newUsers
      }
    });
  } catch (error) {
    console.error('Error getting user stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get user statistics'
    });
  }
};
