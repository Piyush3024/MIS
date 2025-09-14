import { PrismaClient } from "@prisma/client";
import path from "path";
import fs from "fs";

const prisma = new PrismaClient();

export const createCourse = async (req, res) => {
  try {
    const { course_code, course_name, description } = req.body;

    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated"
      });
    }

    let imagePath = null;
    if (req.file) {
      // Store relative path for database
      imagePath = req.file.path.replace(/\\/g, '/'); // Normalize path separators
    }

    const course = await prisma.course.create({
      data: {
        course_code,
        course_name,
        description,
        image: imagePath,
        created_by: req.user.user_id
      },
      include: {
        user: {
          select: {
            username: true,
            email: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: "Course created successfully",
      data: {
        ...course,
        image_url: imagePath ? `${process.env.API_URL || 'http://localhost:5000'}/uploads/courses/images/${path.basename(imagePath)}` : null
      }
    });

    // Don't delete the file after upload
    // if (req.file) {
    //   fs.unlink(req.file.path, (err) => {
    //     if (err) console.error('Error deleting file:', err);
    //   });
    // }
  } catch (error) {
    console.error("Error in createCourse:", error);
    res.status(500).json({
      success: false,
      message: "Error creating course",
      error: error.message
    });
  }
};

export const updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { course_code, course_name, description } = req.body;

    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated"
      });
    }

    // Check if course exists
    const existingCourse = await prisma.course.findUnique({
      where: { course_id: parseInt(courseId) }
    });
    if (!existingCourse) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    // Check if user is authorized (creator or Admin)
    if (existingCourse.created_by !== req.user.user_id && req.user.role !== 'Admin') {
      return res.status(403).json({
        success: false,
        message: "Unauthorized to update this course"
      });
    }

    let imagePath = existingCourse.image;
    if (req.file) {
      // Store new image path
      imagePath = req.file.path.replace(/\\/g, '/'); // Normalize path separators

      // Delete old image if it exists
      if (existingCourse.image) {
        const oldImagePath = path.join(process.cwd(), existingCourse.image);
        fs.unlink(oldImagePath, (err) => {
          if (err) console.error('Error deleting old image:', err);
        });
      }
    }

    const course = await prisma.course.update({
      where: { course_id: parseInt(courseId) },
      data: {
        course_code,
        course_name,
        description,
        image: imagePath
      },
      include: {
        user: {
          select: {
            username: true,
            email: true
          }
        }
      }
    });

    res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: {
        ...course,
        image_url: imagePath ? `${process.env.API_URL || 'http://localhost:5000'}/Uploads/courses/images/${path.basename(imagePath)}` : null
      }
    });
  } catch (error) {
    console.error("Error in updateCourse:", error);
    res.status(500).json({
      success: false,
      message: "Error updating course",
      error: error.message
    });
  }
};

export const deleteCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    await prisma.course.delete({
      where: { course_id: parseInt(courseId) }
    });

    res.json({
      success: true,
      message: "Course deleted successfully"
    });
  } catch (error) {
    console.error("Error in deleteCourse:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting course",
      error: error.message
    });
  }
};

export const getAllCourses = async (req, res) => {
  try {
    const courses = await prisma.course.findMany({
      include: {
        user: {
          select: {
            username: true,
            email: true
          }
        },
        semesters: {
          include: {
            subjects: {
              include: {
                chapter: {
                  include: {
                    topic: true
                  }
                }
              }
            }
          }
        }
      }
    });

    // Add image URLs to each course
    const coursesWithImageUrls = courses.map(course => ({
      ...course,
      image_url: course.image ? `${process.env.API_URL || 'http://localhost:5000'}/uploads/courses/images/${path.basename(course.image)}` : null
    }));

    res.json({
      success: true,
      data: coursesWithImageUrls
    });
  } catch (error) {
    console.error("Error in getAllCourses:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching courses",
      error: error.message
    });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const { courseId } = req.params;

    const course = await prisma.course.findUnique({
      where: { course_id: parseInt(courseId) },
      include: {
        user: {
          select: {
            username: true,
            email: true
          }
        },
        semesters: {
          include: {
            subjects: {
              include: {
                chapter: {
                  include: {
                    topic: true
                  }
                }
              }
            }
          }
        }
      }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    // Add image URL to the response
    const courseWithImageUrl = {
      ...course,
      image_url: course.image ? `${process.env.API_URL || 'http://localhost:5000'}/uploads/courses/images/${path.basename(course.image)}` : null
    };

    res.json({
      success: true,
      data: courseWithImageUrl
    });
  } catch (error) {
    console.error("Error in getCourseById:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching course",
      error: error.message
    });
  }
};

export const getCourseTitles = async (req, res) => {
  try {
    const { courseIds } = req.body; // Expect an array of course IDs in the request body

    if (!Array.isArray(courseIds) || courseIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or empty courseIds array",
      });
    }

    // Fetch course titles for the given course IDs
    const courseTitles = await prisma.course.findMany({
      where: {
        course_id: {
          in: courseIds, // Use the `in` operator to filter by multiple IDs
        },
      },
      select: {
        course_id: true, // Include course_id for reference
        course_name: true, // Fetch only the course_name
      },
    });

    res.status(200).json({
      success: true,
      data: courseTitles,
    });
  } catch (error) {
    console.error("Error in getCourseTitles:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching course titles",
      error: error.message,
    });
  }
};

// export const getCourseTitles = async (req, res) => {


//   try {
//     const { courseIds } = req.body; 

//     if (!Array.isArray(courseIds) || courseIds.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "Invalid or empty courseIds array",
//       });
//     }
//     // Fetch only the course titles from the database
//     const courseTitles = await prisma.course.findMany({
//       select: {
//         course_id: true, // Include course_id for unique identification
//         course_name: true, // Fetch only the course_name
//       },
//     });

//     res.status(200).json({
//       success: true,
//       data: courseTitles,
//     });
//   } catch (error) {
//     console.error("Error in getCourseTitles:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error fetching course titles",
//       error: error.message,
//     });
//   }
// };