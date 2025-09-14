import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Assign subjects to teacher
export const assignSubjectsToTeacher = async (req, res) => {
  try {
    const { teacher_id, subject_ids } = req.body; // subject_ids should be an array

    // Check if user is authenticated and is admin
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated"
      });
    }

    // Validate input
    if (!teacher_id || !Array.isArray(subject_ids) || subject_ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Teacher ID and subject IDs array are required"
      });
    }

    // Check if teacher exists and has teacher role
    const teacher = await prisma.user.findUnique({
      where: { user_id: parseInt(teacher_id) },
      include: { role: true }
    });

    console.log("Teacher found:", teacher);

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found"
      });
    }

    // Check if subjects exist
    const subjects = await prisma.subject.findMany({
      where: {
        subject_id: {
          in: subject_ids.map(id => parseInt(id))
        }
      }
    });

    console.log("Subjects found:", subjects);

    if (subjects.length !== subject_ids.length) {
      return res.status(404).json({
        success: false,
        message: "One or more subjects not found"
      });
    }

    // Check for existing assignments
    const existingAssignments = await prisma.teacherSubjectAssignment.findMany({
      where: {
        teacher_id: parseInt(teacher_id),
        subject_id: {
          in: subject_ids.map(id => parseInt(id))
        },
        // is_active: true
      }
    });

    const existingSubjectIds = existingAssignments.map(assignment => assignment.subject_id);
    const newSubjectIds = subject_ids.filter(id => !existingSubjectIds.includes(parseInt(id)));

    if (newSubjectIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "All subjects are already assigned to this teacher"
      });
    }

    // Create new assignments
    const assignments = await prisma.teacherSubjectAssignment.createMany({
      data: newSubjectIds.map(subject_id => ({
        teacher_id: parseInt(teacher_id),
        subject_id: parseInt(subject_id),
        assigned_by: req.user.user_id
      }))
    });

    console.error("Assignments created:", assignments);

    // Fetch created assignments with details
    const createdAssignments = await prisma.teacherSubjectAssignment.findMany({
      where: {
        teacher_id: parseInt(teacher_id),
        subject_id: {
          in: newSubjectIds.map(id => parseInt(id))
        },
        is_active: true
      },
      include: {
        teacher: {
          select: {
            user_id: true,
            username: true,
            email: true,
            full_name: true
          }
        },
        subject: {
          select: {
            subject_id: true,
            subject_code: true,
            subject_name: true,
            semester: {
              select: {
                semester_id: true,
                semester_name: true,
                course: {
                  select: {
                    course_id: true,
                    course_name: true
                  }
                }
              }
            }
          }
        },
        admin: {
          select: {
            username: true,
            full_name: true
          }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: `Successfully assigned ${newSubjectIds.length} subjects to teacher`,
      data: createdAssignments,
      skipped: existingSubjectIds.length > 0 ? `${existingSubjectIds.length} subjects were already assigned` : null
    });

  } catch (error) {
    console.error("Error in assignSubjectsToTeacher:", error);
    res.status(500).json({
      success: false,
      message: "Error assigning subjects to teacher",
      error: error.message
    });
  }
};

// Remove subject assignment from teacher
export const removeSubjectFromTeacher = async (req, res) => {
  try {
    const { teacher_id, subject_id } = req.params;

    // Check if user is authenticated and is admin
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated"
      });
    }

    // Check if assignment exists
    const assignment = await prisma.teacherSubjectAssignment.findFirst({
      where: {
        teacher_id: parseInt(teacher_id),
        subject_id: parseInt(subject_id),
        is_active: true
      },
      include: {
        teacher: {
          select: {
            username: true,
            full_name: true
          }
        },
        subject: {
          select: {
            subject_code: true,
            subject_name: true
          }
        }
      }
    });

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found or already inactive"
      });
    }

    // Deactivate assignment instead of deleting
    await prisma.teacherSubjectAssignment.update({
      where: {
        assignment_id: assignment.assignment_id
      },
      data: {
        is_active: false
      }
    });

    res.json({
      success: true,
      message: "Subject assignment removed successfully",
      data: {
        teacher: assignment.teacher,
        subject: assignment.subject
      }
    });

  } catch (error) {
    console.error("Error in removeSubjectFromTeacher:", error);
    res.status(500).json({
      success: false,
      message: "Error removing subject assignment",
      error: error.message
    });
  }
};

// Get all assignments for a teacher
export const getTeacherAssignments = async (req, res) => {
  try {
    const { teacher_id } = req.params;

    const assignments = await prisma.teacherSubjectAssignment.findMany({
      where: {
        teacher_id: parseInt(teacher_id),
        is_active: true
      },
      include: {
        subject: {
          select: {
            subject_id: true,
            subject_code: true,
            subject_name: true,
            description: true,
            semester: {
              select: {
                semester_id: true,
                semester_name: true,
                semester_number: true,
                course: {
                  select: {
                    course_id: true,
                    course_name: true,
                    course_code: true,
                  }
                }
              }
            }
          }
        },
        admin: {
          select: {
            username: true,
            full_name: true
          }
        }
      },
      orderBy: {
        assigned_at: 'desc'
      }
    });

    res.json({
      success: true,
      message: `Found ${assignments.length} active assignments for teacher`,
      data: assignments
    });

  } catch (error) {
    console.error("Error in getTeacherAssignments:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching teacher assignments",
      error: error.message
    });
  }
};

// Get all teachers assigned to a subject
export const getSubjectTeachers = async (req, res) => {
  try {
    const { subject_id } = req.params;

    const assignments = await prisma.teacherSubjectAssignment.findMany({
      where: {
        subject_id: parseInt(subject_id),
        is_active: true
      },
      include: {
        teacher: {
          select: {
            user_id: true,
            username: true,
            email: true,
            full_name: true,
            phone: true,
            location: true
          }
        },
        admin: {
          select: {
            username: true,
            full_name: true
          }
        }
      },
      orderBy: {
        assigned_at: 'desc'
      }
    });

    res.json({
      success: true,
      message: `Found ${assignments.length} teachers assigned to this subject`,
      data: assignments
    });

  } catch (error) {
    console.error("Error in getSubjectTeachers:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching subject teachers",
      error: error.message
    });
  }
};

// Get all assignments (admin view)
export const getAllAssignments = async (req, res) => {
  try {
    const { page = 1, limit = 10, teacher_id, subject_id, course_id } = req.query;

    const where = {
      is_active: true
    };

    if (teacher_id) where.teacher_id = parseInt(teacher_id);
    if (subject_id) where.subject_id = parseInt(subject_id);
    if (course_id) {
      where.subject = {
        semester: {
          course_id: parseInt(course_id)
        }
      };
    }

    const assignments = await prisma.teacherSubjectAssignment.findMany({
      where,
      include: {
        teacher: {
          select: {
            user_id: true,
            username: true,
            email: true,
            full_name: true
          }
        },
        subject: {
          select: {
            subject_id: true,
            subject_code: true,
            subject_name: true,
            semester: {
              select: {
                semester_id: true,
                semester_name: true,
                semester_number: true,
                course: {
                  select: {
                    course_id: true,
                    course_name: true,
                    course_code: true
                  }
                }
              }
            }
          }
        },
        admin: {
          select: {
            username: true,
            full_name: true
          }
        }
      },
      orderBy: {
        assigned_at: 'desc'
      },
      skip: (parseInt(page) - 1) * parseInt(limit),
      take: parseInt(limit)
    });

    const totalCount = await prisma.teacherSubjectAssignment.count({
      where
    });

    res.json({
      success: true,
      message: "Assignments fetched successfully",
      data: assignments,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        hasNext: parseInt(page) < Math.ceil(totalCount / parseInt(limit)),
        hasPrev: parseInt(page) > 1
      }
    });

  } catch (error) {
    console.error("Error in getAllAssignments:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching assignments",
      error: error.message
    });
  }
};

// Get available subjects for assignment (subjects not assigned to a teacher)
export const getAvailableSubjectsForTeacher = async (req, res) => {
  try {
    const { teacher_id } = req.params;

    // Get all subjects
    const allSubjects = await prisma.subject.findMany({
      include: {
        semester: {
          include: {
            course: {
              select: {
                course_id: true,
                course_name: true,
                course_code: true
              }
            }
          }
        }
      }
    });

    // Get already assigned subjects for this teacher
    const assignedSubjects = await prisma.teacherSubjectAssignment.findMany({
      where: {
        teacher_id: parseInt(teacher_id),
        is_active: true
      },
      select: {
        subject_id: true
      }
    });

    const assignedSubjectIds = assignedSubjects.map(assignment => assignment.subject_id);
    const availableSubjects = allSubjects.filter(subject => !assignedSubjectIds.includes(subject.subject_id));

    res.json({
      success: true,
      message: `Found ${availableSubjects.length} available subjects for assignment`,
      data: availableSubjects
    });

  } catch (error) {
    console.error("Error in getAvailableSubjectsForTeacher:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching available subjects",
      error: error.message
    });
  }
};

// Get teachers available for subject assignment
export const getAvailableTeachersForSubject = async (req, res) => {
  try {
    const { subject_id } = req.params;

    // Get all teachers (users with teacher role - assuming role_id for teacher)
    const allTeachers = await prisma.user.findMany({
      where: {
        role: {
          name: "Teacher" // Adjust this based on your role naming
        }
      },
      select: {
        user_id: true,
        username: true,
        email: true,
        full_name: true,
        phone: true,
        location: true
      }
    });

    // Get already assigned teachers for this subject
    const assignedTeachers = await prisma.teacherSubjectAssignment.findMany({
      where: {
        subject_id: parseInt(subject_id),
        is_active: true
      },
      select: {
        teacher_id: true
      }
    });

    const assignedTeacherIds = assignedTeachers.map(assignment => assignment.teacher_id);
    const availableTeachers = allTeachers.filter(teacher => !assignedTeacherIds.includes(teacher.user_id));

    res.json({
      success: true,
      message: `Found ${availableTeachers.length} available teachers for assignment`,
      data: availableTeachers
    });

  } catch (error) {
    console.error("Error in getAvailableTeachersForSubject:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching available teachers",
      error: error.message
    });
  }
};

// Bulk assignment - assign multiple teachers to multiple subjects
export const bulkAssignTeachersToSubjects = async (req, res) => {
  try {
    const { assignments } = req.body; // Array of {teacher_id, subject_id} objects

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "User not authenticated"
      });
    }

    if (!Array.isArray(assignments) || assignments.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Assignments array is required"
      });
    }

    // Validate assignment structure
    const invalidAssignments = assignments.filter(
      assignment => !assignment.teacher_id || !assignment.subject_id
    );

    if (invalidAssignments.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Each assignment must have teacher_id and subject_id"
      });
    }

    // Check for existing assignments
    const existingAssignments = await prisma.teacherSubjectAssignment.findMany({
      where: {
        OR: assignments.map(assignment => ({
          teacher_id: parseInt(assignment.teacher_id),
          subject_id: parseInt(assignment.subject_id),
          is_active: true
        }))
      }
    });

    // Filter out existing assignments
    const newAssignments = assignments.filter(assignment => 
      !existingAssignments.some(existing => 
        existing.teacher_id === parseInt(assignment.teacher_id) &&
        existing.subject_id === parseInt(assignment.subject_id)
      )
    );

    if (newAssignments.length === 0) {
      return res.status(400).json({
        success: false,
        message: "All assignments already exist"
      });
    }

    // Create bulk assignments
    await prisma.teacherSubjectAssignment.createMany({
      data: newAssignments.map(assignment => ({
        teacher_id: parseInt(assignment.teacher_id),
        subject_id: parseInt(assignment.subject_id),
        assigned_by: req.user.user_id
      }))
    });

    res.status(201).json({
      success: true,
      message: `Successfully created ${newAssignments.length} assignments`,
      data: {
        created: newAssignments.length,
        skipped: assignments.length - newAssignments.length
      }
    });

  } catch (error) {
    console.error("Error in bulkAssignTeachersToSubjects:", error);
    res.status(500).json({
      success: false,
      message: "Error creating bulk assignments",
      error: error.message
    });
  }
};