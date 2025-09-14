import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import { redis } from "../lib/redis.js";
import cloudinary from "../lib/cloudinary.js";
import sendVerificationEmail from "../lib/mailer.js";
import bcrypt from "bcrypt";
import { sendEmail, emailTemplates, generateTemporaryPassword } from "../config/emailConfig.js";

const prisma = new PrismaClient();

const generateVerificationToken = (userId) => {
  console.log("UserId passed : ", userId)
  return jwt.sign(
    { userId },
    process.env.EMAIL_VERIFICATION_SECRET,
    { expiresIn: "15m" })
};

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ userId },
    process.env.ACCESS_TOKEN_SECRET, {
    expiresIn: "15m",
  });
  const refreshToken = jwt.sign({ userId },
    process.env.REFRESH_TOKEN_SECRET, {
    expiresIn: "7d",
  });
  return { accessToken, refreshToken };
};

const storeRefreshToken = async (userId, refreshToken) => {
  await redis.set(
    `refresh_token:${userId}`,
    refreshToken,
    "EX",
    7 * 24 * 60 * 60
  );
};

const setCookies = (res, accessToken, refreshToken) => {
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 15 * 60 * 1000,
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const signup = async (req, res) => {
  try {
    const { username, email, full_name, phone, role_id, location } = req.body;

    const roleId = parseInt(role_id);

    // Validate required fields
    if (!username || !email || !full_name || !role_id) {
      return res.status(400).json({
        success: false,
        message:
          "Username, email, full_name, and role_id are required",
      });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username },
          { email }],
      },
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "An account with this email or username already exists",
      });
    }

     // ✅ Fetch role for role name
    const role = await prisma.role.findUnique({
      where: { role_id: roleId },
    });

    if (!role) {
      return res.status(400).json({
        success: false,
        message: "Invalid role_id provided",
      });
    }

    // Hash password
    const temporaryPassword = generateTemporaryPassword(12);
    const hashedPassword = await bcrypt.hash(temporaryPassword, 10);

    // Handle image upload if present
    let imageUrl = null;
    if (req.file) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: "user_profiles",
          resource_type: "auto",
        });
        imageUrl = result.secure_url;
      } catch (uploadError) {
        console.error("Failed to upload image:", uploadError);
        return res.status(500).json({
          success: false,
          message: "Failed to upload profile image",
        });
      }
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        full_name,
        phone,
        role_id: roleId,
        location,
        image: imageUrl,
        updated_at: new Date(),
        isTemporaryPassword: true,
      },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        role_id: true,
        location: true,
        image: true,
      },
    });

    const loginUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/admin/login`;

    // Generate verification token
    // const verificationToken = generateVerificationToken(user.user_id);

    // Update user with verification token
    // await prisma.user.update({
    //   where: { user_id: user.user_id },
    //   data: { verification_token: verificationToken },
    // });

    // Send verification email
    // try {
    //   await sendVerificationEmail(email, verificationToken);
    // } catch (emailError) {
    //   console.error("Failed to send verification email:", emailError);
    //   return res.status(500).json({
    //     success: false,
    //     message:
    //       "User created, but failed to send verification email. Please try resending.",
    //     data: user,
    //   });
    // }

    // Prepare email template data
   
    const emailTemplates = emailTemplates.RegistrationEmail(
      username,
      temporaryPassword,
      loginUrl,
      role.name
    );

    // Send welcome email
    try {
      const emailContent = emailTemplates.welcomeEmail(full_name);
      await sendEmail({
        to: user.email,
        ...emailContent,
      });
    } catch (emailError) {
      console.error("Failed to send welcome email:", emailError);
      // Continue with response even if welcome email fails
    }

    res.status(201).json({
      success: true,
      message:
        "Registration successful.",
      data: user,
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({
      success: false,
      message: "Error during registration",
      error: error.message,
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, username, password } = req.body;
    const loginIdentifier = email || username;
    // Find user by email
    const user = await prisma.user.findUnique({
      where: {
        OR: [
          {
            email: loginIdentifier
          },
          {
            username: loginIdentifier
          }
        ]
      },
      include: {
        role: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.email_verified) {
      return res.status(401).json({
        success: false,
        message: "Please verify your email before logging in",
      });
    }

    // Check if user is blocked
    if (user.is_blocked) {
      if (user.blocked_until && new Date() > user.blocked_until) {
        await prisma.user.update({
          where: { user_id: user.user_id },
          data: {
            is_blocked: false,
            blocked_until: null,
          },
        });
      } else {
        return res.status(403).json({
          success: false,
          message: "Your account is temporarily blocked",
          blocked_until: user.blocked_until,
        });
      }
    }

    // Verify password (skip for OAuth users)
    if (user.password) {
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password",
        });
      }
    } else {
      return res.status(401).json({
        success: false,
        message: "Please use OAuth to log in",
      });
    }

    // Generate and store tokens
    const { accessToken, refreshToken } = generateTokens(user.user_id);
    await storeRefreshToken(user.user_id, refreshToken);
    setCookies(res, accessToken, refreshToken);

    if (user.isTemporaryPassword) {
      return res.json({
        success: true,
        requiresPasswordReset: true,
        message: "Please reset your password to continue",
        data: {
          id: encodeId(user.id),
          email: user.email,
          username: user.username,
          role: user.role,
          isTemporaryPassword: true
        },
      });
    }

    res.json({
      success: true,
      message: "Login successful",
      data: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Error in login:", error);
    res.status(500).json({
      success: false,
      message: "Error during login",
      error: error.message,
    });
  }
};

const setpassword = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const { newPassword } = req.body;
    if (!newPassword) {
      return res.status(400).json({
        success: false,
        message: "New Password is required"
      });
    }
    const user = await prisma.user.findUnique({
      where: { user_id }
    });

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { user_id },
      data: {
        password: hashedNewPassword,
        isTemporaryPassword: false,
        updated_at: new Date()
      }
    });

    res.status(200).json({
      success: true,
      message: "Password reset successfully. You can now use your new Password.",
      data: {
        id: encodeId(user.user_id),
        email: user.email,
        username: user.username,
        role: user.role.name
      }
    });
  } catch (error) {
    console.error("Error in resetPassword controller : ", error);
    return res.status(500).json({
      success: false,
      message: "Error during password reset",
      error: error.message
    })
  }
}

// const resendVerification = async (req, res) => {
//   try {
//     const { email } = req.body;

//     if (!email) {
//       return res.status(400).json({
//         success: false,
//         message: "Email is required",
//       });
//     }

//     const user = await prisma.user.findUnique({
//       where: { email },
//     });

//     if (!user) {
//       return res.status(404).json({
//         success: false,
//         message: "User not found",
//       });
//     }

//     if (user.email_verified) {
//       return res.status(400).json({
//         success: false,
//         message: "Email is already verified",
//       });
//     }

//     const verificationToken = generateVerificationToken(user.user_id);
//     await prisma.user.update({
//       where: { user_id: user.user_id },
//       data: { verification_token: verificationToken },
//     });

//     try {
//       await sendVerificationEmail(user.email, verificationToken);
//     } catch (emailError) {
//       console.error("Failed to resend verification email:", emailError);
//       return res.status(500).json({
//         success: false,
//         message: "Failed to resend verification email",
//         error: emailError.message,
//       });
//     }

//     res.json({
//       success: true,
//       message: "Verification email sent successfully",
//     });
//   } catch (error) {
//     console.error("Error in resendVerification controller:", error);
//     res.status(500).json({
//       success: false,
//       message: "Server error while resending verification",
//       error: error.message,
//     });
//   }
// };

const refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "No refresh token provided"
      });
    }
    let decoded;
    try {
      decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    } catch (tokenError) {
      console.error('Refresh token verification failed:', tokenError);

      // Clear invalid cookies
      res.clearCookie('accessToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        domain: process.env.COOKIE_DOMAIN || undefined,
      });

      res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        domain: process.env.COOKIE_DOMAIN || undefined,
      });

      return res.status(401).json({
        success: false,
        message: "Invalid or expired refresh token"
      });
    }
    const storedRefreshToken = await redis.get(`refresh_token:${decoded.userId}`);

    if (!storedRefreshToken || storedRefreshToken !== refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token"
      });
    }

    // Get user from database
    const user = await prisma.users.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        is_active: true,
        isTemporaryPassword: true
      }
    });

    if (!user) {
      // Remove invalid refresh token from Redis
      await redis.del(`refresh_token:${decoded.userId}`);

      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    if (!user.is_active) {
      // Remove refresh token for inactive user
      await redis.del(`refresh_token:${decoded.userId}`);

      return res.status(401).json({
        success: false,
        message: "Account is inactive"
      });
    }

    const accessToken = jwt.sign(
      { userId: decoded.userId },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "15m" }
    );

    // Set new cookies
    setCookies(res, accessToken, newRefreshToken);

    // Update user's last login
    await prisma.user.update({
      where: {
        user_id: user.user_id
      },
      data: {
        last_login: new Date()
      }
    });

    res.json({
      success: true,
      message: "Token refreshed successfully",
      data: {
        id: encodeId(user.user_id),
        email: user.email,
        username: user.username,
        role: user.role.name,
        isTemporaryPassword: user.isTemporaryPassword
      }
    });
  } catch (error) {
    console.error("Error in refreshToken controller:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};

const logout = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    let userId = null;
    if (refreshToken) {
      try {
        const decoded = jwt.verify(
          refreshToken,
          process.env.REFRESH_TOKEN_SECRET
        );
        userId = decoded.userId;
        // Remove refresh token from Redis
        await redis.del(`refresh_token:${decoded.userId}`);
      } catch (tokenError) {
        console.error('Token verification failed during logout:', tokenError);
      }
    }

    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      domain: process.env.COOKIE_DOMAIN || undefined,
    });

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      domain: process.env.COOKIE_DOMAIN || undefined,
    });

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Error in logout controller:", error);
    res.status(500).json({
      success: false,
      message: "Server error during logout",
      ...(process.env.NODE_ENV === 'development' && { error: error.message }),
      error: error.message,
    });
  }
};

const getProfile = async (req, res) => {
  try {
    // Since your middleware sets req.user to the full user object,
    // you can use req.user.user_id directly
    const userId = req.user?.user_id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "User authentication failed - no user ID found",
      });
    }

    const user = await prisma.user.findUnique({
      where: { user_id: userId },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        role_id: true,
        location: true,
        image: true,
        email_verified: true,
        created_at: true,
        updated_at: true,
        role: {
          select: {
            name: true,
          },
        },
        enrollment: {
          select: {
            enrollment_id: true,
            current_semester: true,
            enrollment_date: true,
            status_id: true,
            course: {
              select: {
                course_id: true,
                course_name: true,
                description: true,
                semesters: {
                  select: {
                    semester_id: true,
                    semester_name: true,
                    subjects: {
                      select: {
                        subject_id: true,
                        subject_name: true,
                        description: true,
                      },
                    },
                  },
                },
              },
            },
            enrollmentstatus: {
              // Fixed: should be 'enrollmentstatus' not 'status'
              select: {
                name: true,
                description: true,
              },
            },
          },
        },
        teacher_assignments: {
          select: {
            assignment_id: true,
            assigned_at: true,
            is_active: true,
            subject: {
              select: {
                subject_id: true,
                subject_name: true,
                subject_code: true,
                description: true,
                semester: {
                  select: {
                    semester_id: true,
                    semester_name: true,
                    course: {
                      select: {
                        course_id: true,
                        course_name: true,
                        course_code: true,
                      },
                    },
                  },
                },
              },
            },
            admin: {
              select: {
                user_id: true,
                full_name: true,
                username: true,
              },
            },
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

    if (!user.is_active) {
      return res.status(401).json({
        success: false,
        message: "Account is inactive"
      });
    }

    if (user.role?.name?.toLowerCase() !== "teacher") {
      user.teacher_assignments = null;
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Error in getProfile controller:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching profile",
      error: error.message,
    });
  }
};

const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required",
      });
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Generate reset token (15 minutes expiry)
    const resetToken = jwt.sign(
      { userId: user.user_id, email: user.email },
      process.env.PASSWORD_RESET_SECRET,
      { expiresIn: "15m" }
    );

    // Store reset token in database
    await prisma.user.update({
      where: { user_id: user.user_id },
      data: {
        password_reset_token: resetToken,
        password_reset_expires: new Date(Date.now() + 15 * 60 * 1000) // 15 minutes
      },
    });

    // Create reset link
    const resetLink = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    // Send password reset email
    try {
      const emailContent = emailTemplates.passwordResetEmail(user.full_name, resetLink);
      await sendEmail({
        to: user.email,
        ...emailContent,
      });
    } catch (emailError) {
      console.error("Failed to send password reset email:", emailError);
      return res.status(500).json({
        success: false,
        message: "Failed to send password reset email",
      });
    }

    res.json({
      success: true,
      message: "Password reset link sent to your email",
    });
  } catch (error) {
    console.error("Error in forgotPassword controller:", error);
    res.status(500).json({
      success: false,
      message: "Server error while processing forgot password request",
      error: error.message,
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    // Verify reset token
    const decoded = jwt.verify(token, process.env.PASSWORD_RESET_SECRET);

    // Find user with valid reset token
    const user = await prisma.user.findFirst({
      where: {
        user_id: decoded.userId,
        password_reset_token: token,
        password_reset_expires: {
          gt: new Date(), // Token should not be expired
        },
      },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired reset token",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update password and clear reset token
    await prisma.user.update({
      where: { user_id: user.user_id },
      data: {
        password: hashedPassword,
        password_reset_token: null,
        password_reset_expires: null,
        updated_at: new Date(),
      },
    });

    res.json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    console.error("Error in resetPassword controller:", error);
    if (error.name === "TokenExpiredError") {
      return res.status(400).json({
        success: false,
        message: "Reset token has expired. Please request a new one.",
      });
    }
    res.status(400).json({
      success: false,
      message: "Invalid reset token",
    });
  }
};

const createUser = async (req, res) => {
  try {
    // Only admin can call this (middleware enforced)
    const { username, email, password, full_name, phone, role_id, location } = req.body;
    const roleId = parseInt(role_id);

    if (!username || !email || !password || !full_name || !role_id) {
      return res.status(400).json({
        success: false,
        message: "Username, email, password, full_name, and role_id are required",
      });
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ username }, { email }] },
    });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Username or email already exists",
      });
    }

    // Handle image upload if present
    let imageUrl = null;
    if (req.file) {
      try {
        const result = await cloudinary.uploader.upload(req.file.path, {
          folder: "user_profiles",
          resource_type: "auto",
        });
        imageUrl = result.secure_url;
      } catch (uploadError) {
        console.error("Failed to upload image:", uploadError);
        return res.status(500).json({
          success: false,
          message: "Failed to upload profile image",
        });
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        username,
        email,
        password: hashedPassword,
        full_name,
        phone,
        role_id: roleId,
        location,
        image: imageUrl,
        email_verified: false,
        updated_at: new Date(),
      },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        role_id: true,
        location: true,
        image: true,
        email_verified: true,
      },
    });

    // Generate verification token
    const verificationToken = generateVerificationToken(user.user_id);
    await prisma.user.update({
      where: { user_id: user.user_id },
      data: { verification_token: verificationToken },
    });

    // Send verification email
    try {
      await sendVerificationEmail(email, verificationToken);
    } catch (emailError) {
      console.error("Failed to send verification email:", emailError);
      return res.status(500).json({
        success: false,
        message: "User created, but failed to send verification email. Please try resending.",
        data: user,
      });
    }

    // Send welcome email
    try {
      const emailContent = emailTemplates.welcomeEmail(full_name);
      await sendEmail({
        to: user.email,
        ...emailContent,
      });
    } catch (emailError) {
      console.error("Failed to send welcome email:", emailError);
    }

    res.status(201).json({
      success: true,
      message: "User registered. Please check email to verify account.",
      data: user,
    });
  } catch (error) {
    console.error("createUser error:", error);
    res.status(500).json({
      success: false,
      message: "Error during user creation",
      error: error.message,
    });
  }
};

export {
  signup,
  login,
  setpassword,
  refreshToken,
  logout,
  getProfile,
  forgotPassword,
  resetPassword,
  createUser
}