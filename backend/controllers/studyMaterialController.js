import { PrismaClient } from "@prisma/client";
import multer from 'multer';
import path from 'path';
import fs from 'fs';
// import { materialtype_type_name } from '@prisma/client';

const prisma = new PrismaClient();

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

// Helper function to validate material relationships
const validateMaterialRelations = async (subject_id, chapter_id, topic_id) => {
  if (topic_id) {
    const topic = await prisma.topic.findUnique({
      where: { topic_id },
      include: { chapter: true }
    });
    
    if (!topic || topic.chapter_id !== chapter_id || topic.chapter.subject_id !== subject_id) {
      throw new Error('Topic does not belong to the specified chapter and subject');
    }
  }

  if (chapter_id) {
    const chapter = await prisma.chapter.findUnique({
      where: { chapter_id },
      include: { subjects: true }
    });
    
    if (!chapter || chapter.subject_id !== subject_id) {
      throw new Error('Chapter does not belong to the specified subject');
    }
  }

  const subject = await prisma.subject.findUnique({
    where: { subject_id },
    include: { semester: true }
  });

  if (!subject) {
    throw new Error('Subject not found');
  }

  return subject.semester.semester_id;
};

// Helper function to check if user can access material
const canAccessMaterial = async (userId, semesterId) => {
  try {
    // Get user's enrollment
    const enrollment = await prisma.enrollment.findFirst({
      where: { student_id: userId },
      include: { course: true }
    });

    if (!enrollment) {
      return false;
    }

    // Get the semester number of the material
    const materialSemester = await prisma.semester.findUnique({
      where: { semester_id: semesterId }
    });

    if (!materialSemester) {
      return false;
    }

    // User can access materials up to their current semester
    return materialSemester.semester_number <= enrollment.current_semester;
  } catch (error) {
    console.error('Error checking material access:', error);
    return false;
  }
};

// Upload study material
export const uploadStudyMaterial = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
    }

    const { title, description, subject_id, chapter_id, topic_id, material_type_id } = req.body;
    const userId = req.user.user_id;

    // Validate relationships
    const semester_id = await validateMaterialRelations(
      parseInt(subject_id),
      chapter_id ? parseInt(chapter_id) : null,
      topic_id ? parseInt(topic_id) : null
    );

    // Create study material in database
    const studyMaterial = await prisma.studymaterial.create({
      data: {
        title,
        description,
        file_url: `http://localhost:5000/uploads/study_materials/${req.file.filename}`,
        // file_url: `${req.protocol}://${req.get('host')}/uploads/study_materials/${req.file.filename}`,
        file_type: req.file.mimetype,
        file_size: req.file.size,
        updated_at: new Date(),
        subjects: {
          connect: { subject_id: parseInt(subject_id) }
        },
        semester: {
          connect: { semester_id }
        },
        chapter: chapter_id ? {
          connect: { chapter_id: parseInt(chapter_id) }
        } : undefined,
        topic: topic_id ? {
          connect: { topic_id: parseInt(topic_id) }
        } : undefined,
        materialtype: {
          connect: { material_type_id: material_type_id ? parseInt(material_type_id) : 1 }
        },
        user: {
          connect: { user_id: userId }
        }
      },
      include: {
        subjects: true,
        chapter: true,
        topic: true,
        semester: true,
        materialtype: true,
        user: {
          select: {
            username: true,
            email: true,
            full_name: true,
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: "Study material uploaded successfully",
      data: studyMaterial
    });
  } catch (error) {
    console.error("Error uploading study material:", error);
    // If there's an error, delete the uploaded file
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({
      success: false,
      message: error.message || "Error uploading study material"
    });
  }
};

// Get study materials by subject
export const getStudyMaterialsBySubject = async (req, res) => {
  try {
    const { subject_id } = req.params;
    const user_id = req.user.user_id;
    const userRole = req.user.role.name;

    // Get all materials for the subject
    const materials = await prisma.studymaterial.findMany({
      where: {
        subject_id: parseInt(subject_id)
      },
      include: {
        subjects: true,
        chapter: true,
        topic: true,
        semester: true,
        materialtype: true,
        user: {
          select: {
            username: true,
            email: true,
            full_name:true,
          }
        }
      }
    });

    if (userRole === "Admin" || userRole === "Teacher") {
      return res.status(200).json({
        success: true,
        message: "All study materials fetched successfully",
        data: materials,
      });
    }

    // Filter materials based on user's semester access
    const accessibleMaterials = await Promise.all(
      materials.map(async (material) => {
        const canAccess = await canAccessMaterial(user_id, material.semester_id);
        return canAccess ? material : null;
      })
    );

    // Remove null values (materials user can't access)
    const filteredMaterials = accessibleMaterials.filter(material => material !== null);

    res.json({
      success: true,
      data: filteredMaterials
    });
  } catch (error) {
    console.error("Error getting study materials:", error);
    res.status(500).json({
      success: false,
      message: "Error getting study materials"
    });
  }
};

// Get study materials by chapter
export const getStudyMaterialsByChapter = async (req, res) => {
  try {
    const { chapter_id } = req.params;
    const user_id = req.user.user_id;
    const userRole = req.user.role.name;


    // Get all materials for the chapter
    const materials = await prisma.studymaterial.findMany({
      where: {
        chapter_id: parseInt(chapter_id)
      },
      include: {
        subjects: true,
        chapter: true,
        topic: true,
        semester: true,
        materialtype: true,
        user: {
          select: {
            username: true,
            email: true,
            full_name:true,
          }
        }
      }
    });

    if (userRole === "Admin" || userRole === "Teacher") {
      return res.status(200).json({
        success: true,
        message: "All study materials fetched successfully",
        data: materials,
      });
    }


    // Filter materials based on user's semester access
    const accessibleMaterials = await Promise.all(
      materials.map(async (material) => {
        const canAccess = await canAccessMaterial(user_id, material.semester_id);
        return canAccess ? material : null;
      })
    );

    // Remove null values (materials user can't access)
    const filteredMaterials = accessibleMaterials.filter(material => material !== null);

    res.json({
      success: true,
      data: filteredMaterials
    });
  } catch (error) {
    console.error("Error getting study materials:", error);
    res.status(500).json({
      success: false,
      message: "Error getting study materials"
    });
  }
};

// Get study materials by topic
export const getStudyMaterialsByTopic = async (req, res) => {
  try {
    const { topic_id } = req.params;
    const user_id = req.user.user_id;
    const userRole = req.user.role.name;

    // Get all materials for the topic
    const materials = await prisma.studymaterial.findMany({
      where: {
        topic_id: parseInt(topic_id)
      },
      include: {
        subjects: true,
        chapter: true,
        topic: true,
        semester: true,
        materialtype: true,
        user: {
          select: {
            username: true,
            email: true,
            full_name:true,
          }
        }
      }
    });

    if (userRole === "Admin" || userRole === "Teacher") {
      return res.status(200).json({
        success: true,
        message: "All study materials fetched successfully",
        data: materials,
      });
    }

    // Filter materials based on user's semester access
    const accessibleMaterials = await Promise.all(
      materials.map(async (material) => {
        const canAccess = await canAccessMaterial(user_id, material.semester_id);
        return canAccess ? material : null;
      })
    );

    // Remove null values (materials user can't access)
    const filteredMaterials = accessibleMaterials.filter(material => material !== null);

    res.json({
      success: true,
      data: filteredMaterials
    });
  } catch (error) {
    console.error("Error getting study materials:", error);
    res.status(500).json({
      success: false,
      message: "Error getting study materials"
    });
  }
};

// Delete study material
export const deleteStudyMaterial = async (req, res) => {
  try {
    const { material_id } = req.params;
    const user_id = req.user.user_id;

    // Check if material exists and user has permission to delete it
    const material = await prisma.studymaterial.findUnique({
      where: { material_id: parseInt(material_id) }
    });

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Study material not found"
      });
    }

    // Check if user is the uploader or has admin privileges
    if (material.user_id !== user_id && req.user.role.name !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "You don't have permission to delete this material"
      });
    }

    // Delete file from filesystem
    const filePath = path.join(process.cwd(), material.file_url);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await prisma.studymaterial.delete({
      where: { material_id: parseInt(material_id) }
    });

    res.json({
      success: true,
      message: "Study material deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting study material:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting study material"
    });
  }
};

// Get all study materials
export const getAllStudyMaterials = async (req, res) => {
  try {
    // Fetch all study materials from the database
    const studyMaterials = await prisma.studymaterial.findMany({
      include: {
        subjects: {
          select:{
            subject_name: true,
            subject_id: true,
            subject_code:true
          }
        }, 
        chapter: {
          select :{
            chapter_id:true,
            chapter_name:true,
          }
        }, 
        topic: {
          select:{
            topic_id:true,
            topic_name:true,
          }
        }, 
        semester: {
          select:{
            semester_id:true,
            semester_name:true,
          }
        }, 
        materialtype: {
          select:{
            material_type_id:true,
            type_name:true,
          }
        },
        user: {
          select: {
            full_name:true,
            username: true, 
            email: true, 
          },
        },
      },
    });

    // Return the study materials in the response
    res.status(200).json({
      success: true,
      message: "All study materials fetched successfully",
      data: studyMaterials,
    });
  } catch (error) {
    console.error("Error fetching study materials:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching study materials",
      error: error.message,
    });
  }
};

// Update study material
export const updateStudyMaterial = async (req, res) => {
  try {
    const { material_id } = req.params; // Get the material ID from the request parameters
    const { title, description, subject_id, chapter_id, topic_id, material_type_id } = req.body;
    const user_id = req.user.user_id; // Get the authenticated user's ID
    const userRole = req.user.role.name; // Get the user's role

    console.log("Updating study material with data:", req.body);
    // Check if the study material exists
    const material = await prisma.studymaterial.findUnique({
      where: { material_id: parseInt(material_id) },
    });

    if (!material) {
      return res.status(404).json({
        success: false,
        message: "Study material not found",
      });
    }

    // Check if the user has permission to update the material
    if (material.user_id !== user_id && userRole !== "Admin") {
      return res.status(403).json({
        success: false,
        message: "You don't have permission to update this material",
      });
    }

    // If a new file is uploaded, delete the old file from filesystem
    let file_url = material.file_url;
    let file_type = material.file_type;
    let file_size = material.file_size;

    if (req.file) {
      // Delete the old file from filesystem
      const filePath = path.join(process.cwd(), material.file_url);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      // Upload the new file to filesystem
      // file_url = `${req.protocol}://${req.get('host')}/uploads/study_materials/${req.file.filename}`;
      file_url = `http://localhost:5000/uploads/study_materials/${req.file.filename}`;
      file_type = req.file.mimetype;
      file_size = req.file.size;

      // Delete the temporary file
      fs.unlinkSync(req.file.path);
    }

    // Update the study material in the database
    const updatedMaterial = await prisma.studymaterial.update({
      where: { material_id: parseInt(material_id) },
      data: {
        title,
        description,
        file_url,
        file_type,
        file_size,
        subjects: subject_id
          ? {
              connect: { subject_id: parseInt(subject_id) },
            }
          : undefined,
        chapter: chapter_id
          ? {
              connect: { chapter_id: parseInt(chapter_id) },
            }
          : undefined,
        topic: topic_id
          ? {
              connect: { topic_id: parseInt(topic_id) },
            }
          : undefined,
          materialtype: material_type_id
          ? {
              connect: { material_type_id: parseInt(material_type_id) },
            }
          : undefined,
      },
      include: {
        subjects: true,
        chapter: true,
        topic: true,
        semester: true,
        materialtype: true,
        user: {
          select: {
            username: true,
            email: true,
            full_name: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: "Study material updated successfully",
      data: updatedMaterial,
    });

    // console.log(updatedMaterial);
  } catch (error) {
    console.error("Error updating study material:", error);
    res.status(500).json({
      success: false,
      message: "Error updating study material",
      error: error.message,
    });
  }
};

// Add this new controller function
export const getChapterOnlyMaterials = async (req, res) => {
  try {
    const { chapter_id } = req.params;
    const user_id = req.user.user_id;
    const userRole = req.user.role.name;

    // Get materials that have chapter_id but no topic_id
    const materials = await prisma.studymaterial.findMany({
      where: {
        chapter_id: parseInt(chapter_id),
        topic_id: null
      },
      include: {
        subjects: true,
        chapter: true,
        materialtype: true,
        user: {
          select: {
            username: true,
            email: true,
            full_name: true,
          }
        }
      }
    });

    if (userRole === "Admin" || userRole === "Teacher") {
      return res.status(200).json({
        success: true,
        message: "Chapter materials fetched successfully",
        data: materials,
      });
    }

    // Filter materials based on user's semester access
    const accessibleMaterials = await Promise.all(
      materials.map(async (material) => {
        const canAccess = await canAccessMaterial(user_id, material.semester_id);
        return canAccess ? material : null;
      })
    );

    const filteredMaterials = accessibleMaterials.filter(material => material !== null);

    res.json({
      success: true,
      data: filteredMaterials
    });
  } catch (error) {
    console.error("Error getting chapter materials:", error);
    res.status(500).json({
      success: false,
      message: "Error getting chapter materials",
      error: error.message
    });
  }
};

// Add this new controller function
export const getSubjectOnlyMaterials = async (req, res) => {
  try {
    const { subject_id } = req.params;
    const user_id = req.user.user_id;
    const userRole = req.user.role.name;

    // Get materials that only have subject_id (no chapter_id or topic_id)
    const materials = await prisma.studymaterial.findMany({
      where: {
        subject_id: parseInt(subject_id),
        chapter_id: null,
        topic_id: null
      },
      include: {
        subjects: true,
        materialtype: true,
        user: {
          select: {
            username: true,
            email: true,
            full_name: true,
          }
        }
      }
    });

    if (userRole === "Admin" || userRole === "Teacher") {
      return res.status(200).json({
        success: true,
        message: "Subject materials fetched successfully",
        data: materials,
      });
    }

    // Filter materials based on user's semester access
    const accessibleMaterials = await Promise.all(
      materials.map(async (material) => {
        const canAccess = await canAccessMaterial(user_id, material.semester_id);
        return canAccess ? material : null;
      })
    );

    const filteredMaterials = accessibleMaterials.filter(material => material !== null);

    res.json({
      success: true,
      data: filteredMaterials
    });
  } catch (error) {
    console.error("Error getting subject materials:", error);
    res.status(500).json({
      success: false,
      message: "Error getting subject materials"
    });
  }
};