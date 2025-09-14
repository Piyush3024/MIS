import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const createSemester = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { semester_name, semester_number } = req.body;
    const userId = req.user.user_id; // Get the authenticated user's ID

    // First check if the course exists
    const course = await prisma.course.findUnique({
      where: { course_id: parseInt(courseId) }
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found"
      });
    }

    const semester = await prisma.semester.create({
      data: {
        semester_name,
        semester_number: parseInt(semester_number),
        course: {
          connect: {
            course_id: parseInt(courseId)
          }
        },
        user: {
          connect: {
            user_id: userId
          }
        },
        updated_at: new Date()
      },
      include: {
        course: true,
        user: true
      }
    });

    res.status(201).json({
      success: true,
      message: "Semester created successfully",
      data: semester
    });
  } catch (error) {
    console.error("Error in createSemester:", error);
    res.status(500).json({
      success: false,
      message: "Error creating semester",
      error: error.message
    });
  }
};

export const updateSemester = async (req, res) => {
  try {
    const { semesterId } = req.params;
    const { semester_name, semester_number } = req.body;

    const updateData = {};
    if (semester_name) updateData.semester_name = semester_name;
    if (semester_number) updateData.semester_number = parseInt(semester_number);

    const semester = await prisma.semester.update({
      where: { semester_id: parseInt(semesterId) },
      data: updateData,
      include: {
        course: true
      }
    });

    res.json({
      success: true,
      message: "Semester updated successfully",
      data: semester
    });
  } catch (error) {
    console.error("Error in updateSemester:", error);
    res.status(500).json({
      success: false,
      message: "Error updating semester",
      error: error.message
    });
  }
};

export const deleteSemester = async (req, res) => {
  try {
    const { semesterId } = req.params;

    await prisma.semester.delete({
      where: { semester_id: parseInt(semesterId) }
    });

    res.json({
      success: true,
      message: "Semester deleted successfully"
    });
  } catch (error) {
    console.error("Error in deleteSemester:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting semester",
      error: error.message
    });
  }
};

export const getSemesters = async (req, res) => {
  try {
    const { courseId } = req.params;

    const semesters = await prisma.semester.findMany({
      where: {
        course_id: parseInt(courseId)
      },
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
    });

    res.json({
      success: true,
      data: semesters
    });
  } catch (error) {
    console.error("Error in getSemesters:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching semesters",
      error: error.message
    });
  }
};

export const getSemesterById = async (req, res) => {
  try {
    const { semesterId } = req.params;

    const semester = await prisma.semester.findUnique({
      where: { semester_id: parseInt(semesterId) },
      include: {
        course: true,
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
    });

    if (!semester) {
      return res.status(404).json({
        success: false,
        message: "Semester not found"
      });
    }

    res.json({
      success: true,
      data: semester
    });
  } catch (error) {
    console.error("Error in getSemesterById:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching semester",
      error: error.message
    });
  }
};

// Upgrade student's semester
export const upgradeSemester = async (req, res) => {
    try {
        const { studentId, newSemester } = req.body;

        // Validate input
        if (!studentId || !newSemester) {
            return res.status(400).json({
                success: false,
                message: "Student ID and new semester are required"
            });
        }

        // Get student's current enrollment
        const enrollment = await prisma.enrollment.findUnique({
            where: { student_id: studentId },
            include: { course: true }
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "Student not found or not enrolled in any course"
            });
        }

        // Get total semesters in the course
        const totalSemesters = await prisma.semester.count({
            where: { course_id: enrollment.course_id }
        });

        // Validate new semester
        if (newSemester > totalSemesters) {
            return res.status(400).json({
                success: false,
                message: `Invalid semester. Course has only ${totalSemesters} semesters`
            });
        }

        // Update student's semester
        const updatedEnrollment = await prisma.enrollment.update({
            where: { student_id: studentId },
            data: { current_semester: newSemester }
        });

        res.status(200).json({
            success: true,
            message: "Student semester upgraded successfully",
            data: {
                student_id: studentId,
                course: enrollment.course.course_name,
                old_semester: enrollment.current_semester,
                new_semester: newSemester
            }
        });
    } catch (error) {
        console.error('Error upgrading semester:', error);
        res.status(500).json({
            success: false,
            message: "Error upgrading student semester"
        });
    }
};

// Get student's current semester and access information
export const getStudentSemesterInfo = async (req, res) => {
    try {
        const { studentId } = req.params;

        const enrollment = await prisma.enrollment.findUnique({
            where: { student_id: parseInt(studentId) },
            include: {
                course: true,
                student: {
                    select: {
                        first_name: true,
                        last_name: true,
                        email: true
                    }
                }
            }
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "Student not found or not enrolled in any course"
            });
        }

        // Get total semesters in the course
        const totalSemesters = await prisma.semester.count({
            where: { course_id: enrollment.course_id }
        });

        res.status(200).json({
            success: true,
            data: {
                student: {
                    name: `${enrollment.student.first_name} ${enrollment.student.last_name}`,
                    email: enrollment.student.email
                },
                course: enrollment.course.course_name,
                current_semester: enrollment.current_semester,
                total_semesters: totalSemesters,
                accessible_semesters: Array.from(
                    { length: enrollment.current_semester },
                    (_, i) => i + 1
                )
            }
        });
    } catch (error) {
        console.error('Error getting student semester info:', error);
        res.status(500).json({
            success: false,
            message: "Error getting student semester information"
        });
    }
};

// export const getAccessibleSemesters = async (req, res) => {
//   try {
//     const { studentId } = req.params;

//     // Get student's enrollment information
//     const enrollment = await prisma.enrollment.findUnique({
//       where: { student_id: parseInt(studentId) },
//       include: {
//         course: true
//       }
//     });

//     if (!enrollment) {
//       return res.status(404).json({
//         success: false,
//         message: "Student not found or not enrolled in any course"
//       });
//     }

//     // Fetch all semesters with number less than or equal to current semester
//     const accessibleSemesters = await prisma.semester.findMany({
//       where: {
//         course_id: enrollment.course_id,
//         semester_number: {
//           lte: enrollment.currentSemesterNumber // less than or equal to current semester
//         }
//       },
//       include: {
//         subjects: {
//           include: {
//             chapter: {
//               include: {
//                 topic: true
//               }
//             }
//           }
//         }
//       },
//       orderBy: {
//         semester_number: 'asc' // Order by semester number ascending
//       }
//     });

//     res.status(200).json({
//       success: true,
//       data: {
//         student_info: {
//           current_semester: enrollment.current_semester,
//           course_name: enrollment.course.course_name
//         },
//         accessible_semesters: accessibleSemesters
//       }
//     });

//   } catch (error) {
//     console.error("Error in getAccessibleSemesters:", error);
//     res.status(500).json({
//       success: false,
//       message: "Error fetching accessible semesters",
//       error: error.message
//     });
//   }
// };

export const getAccessibleSemesters = async (req, res) => {
  try {
    const { studentId } = req.params;

    // Get student's enrollment information
    const enrollment = await prisma.enrollment.findUnique({
      where: { student_id: parseInt(studentId) },
      include: {
        course: {
          include: {
            semesters: true // Include semesters to get semester details
          }
        }
      }
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Student not found or not enrolled in any course"
      });
    }

    // Find the current semester details to get the semester number
    const currentSemesterDetails = enrollment.course.semesters.find(
      semester => semester.semester_id === enrollment.current_semester
    );

    if (!currentSemesterDetails) {
      return res.status(404).json({
        success: false,
        message: "Current semester not found"
      });
    }

    // Fetch all semesters with number less than or equal to current semester
    const accessibleSemesters = await prisma.semester.findMany({
      where: {
        course_id: enrollment.course_id,
        semester_number: {
          lte: currentSemesterDetails.semester_number // Use the semester number from current semester details
        }
      },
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
      },
      orderBy: {
        semester_number: 'asc' // Order by semester number ascending
      }
    });

    res.status(200).json({
      success: true,
      data: {
        student_info: {
          current_semester: enrollment.current_semester, // Semester ID
          current_semester_number: currentSemesterDetails.semester_number, // Semester Number
          course_name: enrollment.course.course_name
        },
        accessible_semesters: accessibleSemesters
      }
    });

  } catch (error) {
    console.error("Error in getAccessibleSemesters:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching accessible semesters",
      error: error.message
    });
  }
};

export const getAllSemesters = async (req, res) => {
  try {
    // Fetch all semesters from the database
    const semesters = await prisma.semester.findMany({
      include: {
        course: {
          select: {
            course_code: true, 
            course_name: true,
          },
        }, // Include course details if needed
        subjects: {
          include: {
            chapter: {
              include: {
                topic: true, // Include topics if needed
              },
            },
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      data: semesters,
    });
  } catch (error) {
    console.error("Error in getAllSemesters:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching all semesters",
      error: error.message,
    });
  }
};

export const getSemesterTitles = async (req, res) => {
  try {
    const { semesterIds } = req.body; // Expect an array of course IDs in the request body

    if (!Array.isArray(semesterIds) || semesterIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or empty semesterIds array",
      });
    }

    // Fetch course titles for the given course IDs
    const semesterTitles = await prisma.semester.findMany({
      where: {
        semester_id: {
          in: semesterIds, // Use the `in` operator to filter by multiple IDs
        },
      },
      select: {
        semester_id: true, // Include course_id for reference
        semester_name: true, // Fetch only the course_name
      },
    });

    res.status(200).json({
      success: true,
      data: semesterTitles,
    });
  } catch (error) {
    console.error("Error in getSemesterTitles:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching semester titles",
      error: error.message,
    });
  }
};