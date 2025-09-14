import { PrismaClient } from "@prisma/client";
import { sendEmail, emailTemplates } from "../config/emailConfig.js";
const prisma = new PrismaClient();

// Enroll a student in a course
export const enrollStudent = async (req, res) => {
  try {
    const { studentId, courseId, current_semester } = req.body;

    // Validate input
    if (!studentId || !courseId || !current_semester) {
      return res.status(400).json({
        success: false,
        message: "Student ID, course ID, and current semester are required",
      });
    }

    // Check if student is already enrolled in any course
    const existingEnrollment = await prisma.enrollment.findUnique({
      where: { student_id: studentId },
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: "Student is already enrolled in a course",
        current_course: existingEnrollment.course_id,
      });
    }

    // Check if course exists and get total semesters
    const course = await prisma.course.findUnique({
      where: { course_id: courseId },
      include: {
        semesters: true,
      },
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    if (!course || !course.semesters.some(sem => sem.semester_id === current_semester)) {
      console.log("Course not found or semester mismatch");
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Create enrollment
    const enrollment = await prisma.enrollment.create({
      data: {
        student_id: studentId,
        course_id: courseId,
        current_semester: current_semester,
        status_id: 2,
      },
      include: {
        user: {
          select: {
            full_name: true,
            email: true,
          },
        },
        course: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Student enrolled successfully",
      data: enrollment,
    });
  } catch (error) {
    console.error("Error enrolling student:", error);
    res.status(500).json({
      success: false,
      message: "Error enrolling student",
    });
  }
};

// Get all students enrolled in a course
export const getCourseEnrollments = async (req, res) => {
  try {
    const { courseId } = req.params;

    const semesters = await prisma.semester.findMany({
      where: { course_id: parseInt(courseId) },
    });

    const enrollments = await prisma.enrollment.findMany({
      where: { course_id: parseInt(courseId) },
      include: {
        user: true,
        enrollmentstatus: true,
        course: {
          include: {
            semesters: true, 
          },
        },
      },
    });
    const enrollmentsWithSemester = enrollments.map((enrollment) => {
      console.log("Current Semester: ", enrollment.current_semester); 
      console.log("Course Semesters: ", enrollment.course.semesters);
      // Find the semester where semester_number matches current_semester
      const semester = enrollment.course.semesters.find(
        (sem) => sem.semester_id === enrollment.current_semester
      );
      console.log("Found Semester: ", semester);
      return {
        ...enrollment,
        semester: semester || null,
      };
    });

    res.status(200).json({
      success: true,
      data: {
        total_students: enrollments.length,
        students: enrollmentsWithSemester,
      },
    });
  } catch (error) {
    console.error("Error getting course enrollments:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching course enrollments",
    });
  }
};

// Get students by semester in a course
export const getStudentsBySemester = async (req, res) => {
  try {
    const { courseId, semester } = req.params;

    const enrollments = await prisma.enrollment.findMany({
      where: {
        course_id: parseInt(courseId),
        current_semester: parseInt(semester),
      },
      include: {
        user: {
          select: {
            full_name: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      data: {
        course_id: courseId,
        semester: semester,
        total_students: enrollments.length,
        students: enrollments,
      },
    });
  } catch (error) {
    console.error("Error getting students by semester:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching students by semester",
    });
  }
};

// Get semester-wise student distribution for a course
export const getSemesterDistribution = async (req, res) => {
  try {
    const { courseId } = req.params;

    // Get all semesters in the course
    const semesters = await prisma.semester.findMany({
      where: { course_id: parseInt(courseId) },
      orderBy: { semester_number: "asc" },
    });

    // Get enrollments for each semester
    const distribution = await Promise.all(
      semesters.map(async (semester) => {
        const enrollments = await prisma.enrollment.findMany({
          where: {
            course_id: parseInt(courseId),
            current_semester: semester.semester_id,
          },
          include: {
            user: {
              select: {
                full_name: true,
                email: true,
              },
            },
          },
        });

        return {
          semester_number: semester.semester_number,
          semester_name: semester.semester_name,
          total_students: enrollments.length,
          students: enrollments,
        };
      })
    );

    res.status(200).json({
      success: true,
      data: {
        course_id: courseId,
        total_semesters: semesters.length,
        semester_distribution: distribution,
      },
    });
  } catch (error) {
    console.error("Error getting semester distribution:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching semester distribution",
    });
  }
};

// Self-enroll in a course
export const selfEnroll = async (req, res) => {
  try {
    const { courseId, current_semester } = req.body;
    const studentId = req.user.user_id;

    const courseIdInt = parseInt(courseId);

    // Validate input
    if (!courseIdInt || !current_semester) {
      return res.status(400).json({
        success: false,
        message: "Course ID and current semester are required",
      });
    }

    // Check if student is already enrolled in any course
    const existingEnrollment = await prisma.enrollment.findUnique({
      where: { student_id: studentId },
    });

    if (existingEnrollment) {
      return res.status(400).json({
        success: false,
        message: "You are already enrolled in a course",
        current_course: existingEnrollment.course_id,
      });
    }

    // Check if course exists and get total semesters
    const course = await prisma.course.findUnique({
      where: { course_id: courseIdInt},
      include: {
        semesters: true,
      },
    });

    if (!course || !course.semesters.some(sem => sem.semester_id === current_semester)) {
      console.log("Course not found or semester mismatch");
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    // Get student details
    const student = await prisma.user.findUnique({
      where: { user_id: studentId },
    });

    // Validate semester number
    // if (current_semester > course.semesters.length) {
    //   return res.status(400).json({
    //     success: false,
    //     message: `Invalid semester. Course has only ${course.semesters.length} semesters`,
    //   });
    // }

    // Get Pending status ID
    const pendingStatus = await prisma.enrollmentstatus.findUnique({
      where: { name: "Pending" },
    });

    if (!pendingStatus) {
      return res.status(500).json({
        success: false,
        message: "Error: Pending status not found",
      });
    }

    // Create enrollment with pending status
    const enrollment = await prisma.enrollment.create({
      data: {
        student_id: studentId,
        course_id: courseId,
        current_semester: current_semester,
        status_id: pendingStatus.status_id,
      },
      include: {
        user: {
          select: {
            full_name: true,
            email: true,
          },
        },
        course: true,
        enrollmentstatus: true,
      },
    });

    // Send enrollment confirmation email
    const emailContent = emailTemplates.enrollmentConfirmation(
      `${student.full_name}`,
      course.course_name,
      current_semester
    );

    await sendEmail({
      to: student.email,
      ...emailContent,
    });

    res.status(201).json({
      success: true,
      message:
        "Enrollment request submitted successfully. Waiting for admin approval.",
      data: enrollment,
    });
  } catch (error) {
    console.error("Error in self-enrollment:", error);
    res.status(500).json({
      success: false,
      message: "Error submitting enrollment request",
    });
  }
};

// Update enrollment status (admin only)
export const updateEnrollmentStatus = async (req, res) => {
  try {
    const { enrollmentId } = req.params;
    const { status } = req.body;

    // Validate enrollmentId
    if (!enrollmentId) {
      return res.status(400).json({
        success: false,
        message: "Enrollment ID is required",
      });
    }

    // Parse enrollmentId to integer
    const parsedEnrollmentId = parseInt(enrollmentId);
    if (isNaN(parsedEnrollmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID format",
      });
    }

    // Validate status
    if (!["Approved", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Must be either 'Approved' or 'Rejected'",
      });
    }

    // Get the status ID
    const statusRecord = await prisma.enrollmentstatus.findUnique({
      where: { name: status },
    });

    if (!statusRecord) {
      return res.status(500).json({
        success: false,
        message: `Error: ${status} status not found`,
      });
    }

    // Check if enrollment exists and is pending
    const enrollment = await prisma.enrollment.findUnique({
      where: { enrollment_id: parsedEnrollmentId },
      include: {
        user: true,
        course: true,
        enrollmentstatus: true,
      },
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    if (enrollment.enrollmentstatus.name !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Can only update pending enrollments",
      });
    }

    // Update enrollment status
    const updatedEnrollment = await prisma.enrollment.update({
      where: { enrollment_id: parsedEnrollmentId },
      data: {
        status_id: statusRecord.status_id,
      },
      include: {
        user: {
          select: {
            full_name: true,
            email: true,
          },
        },
        course: true,
        enrollmentstatus: true,
      },
    });

    // Send email based on status
    const studentName = `${enrollment.user.full_name}`;
    const emailContent =
      status === "Approved"
        ? emailTemplates.enrollmentApproved(
            studentName,
            enrollment.course.course_name,
            enrollment.current_semester
          )
        : emailTemplates.enrollmentRejected(
            studentName,
            enrollment.course.course_name,
            enrollment.current_semester
          );

    await sendEmail({
      to: enrollment.user.email,
      ...emailContent,
    });

    res.json({
      success: true,
      message: `Enrollment ${status.toLowerCase()} successfully`,
      data: updatedEnrollment,
    });
  } catch (error) {
    console.error("Error updating enrollment status:", error);
    res.status(500).json({
      success: false,
      message: "Error updating enrollment status",
    });
  }
};

// Get pending enrollments (admin only)
export const getPendingEnrollments = async (req, res) => {
  try {
    // First get the Pending status ID
    const pendingStatus = await prisma.enrollmentstatus.findUnique({
      where: { name: "Pending" },
    });

    if (!pendingStatus) {
      return res.status(500).json({
        success: false,
        message: "Error: Pending status not found",
      });
    }

    // Get all pending enrollments
    const pendingEnrollments = await prisma.enrollment.findMany({
      where: {
        status_id: pendingStatus.status_id,
      },
      include: {
        user: {
          select: {
            full_name: true,
            email: true,
            phone: true,
          },
        },
        course: true,
        enrollmentstatus: true,
      },
    });

    res.json({
      success: true,
      data: pendingEnrollments,
    });
  } catch (error) {
    console.error("Error getting pending enrollments:", error);
    res.status(500).json({
      success: false,
      message: "Error getting pending enrollments",
    });
  }
};

// Get user's enrollment status
export const getUserEnrollmentStatus = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const enrollment = await prisma.enrollment.findUnique({
      where: { student_id: userId },
      include: {
        course: true,
      },
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "No enrollment found",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        status: enrollment.status,
        course: enrollment.course.course_name,
        current_semester: enrollment.current_semester,
        enrollment_date: enrollment.enrollment_date,
      },
    });
  } catch (error) {
    console.error("Error getting user enrollment status:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching enrollment status",
    });
  }
};

// Upgrade student's semester (admin only)
export const upgradeStudentSemester = async (req, res) => {
  try {
    const { enrollmentId } = req.params;
    const { newSemester } = req.body;

    // Validate input
    if (!enrollmentId || !newSemester) {
      return res.status(400).json({
        success: false,
        message: "Enrollment ID and new semester are required",
      });
    }

    // Parse enrollmentId to integer
    const parsedEnrollmentId = parseInt(enrollmentId);
    if (isNaN(parsedEnrollmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID format",
      });
    }

    // Get enrollment with course details
    const enrollment = await prisma.enrollment.findUnique({
      where: { enrollment_id: parsedEnrollmentId },
      include: {
        user: true,
        course: {
          include: {
            semesters: true,
          },
        },
      },
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    // // Check if new semester is valid
    // if (newSemester > enrollment.course.semesters.length) {
    //   return res.status(400).json({
    //     success: false,
    //     message: `Invalid semester. Course has only ${enrollment.course.semesters.length} semesters`,
    //   });
    // }

    // Check if new semester is greater than current semester
    if (newSemester <= enrollment.current_semester) {
      return res.status(400).json({
        success: false,
        message: "New semester must be greater than current semester",
      });
    }

    // Update student's semester
    const updatedEnrollment = await prisma.enrollment.update({
      where: { enrollment_id: parsedEnrollmentId },
      data: {
        current_semester: newSemester,
      },
      include: {
        user: {
          select: {
            full_name: true,
            email: true,
          },
        },
        course: true,
      },
    });

    // Send semester upgrade email
    const studentName = `${enrollment.user.full_name}`;
    const emailContent = emailTemplates.semesterUpgrade(
      studentName,
      enrollment.course.course_name,
      newSemester
    );

    await sendEmail({
      to: enrollment.user.email,
      ...emailContent,
    });

    res.json({
      success: true,
      message: `Student's semester upgraded successfully to semester ${newSemester}`,
      data: updatedEnrollment,
    });
  } catch (error) {
    console.error("Error upgrading student semester:", error);
    res.status(500).json({
      success: false,
      message: "Error upgrading student semester",
    });
  }
};

export const checkEnrollmentStatus = async (req, res) => {
  try {
    const studentId = req.user.user_id;

    const existingEnrollment = await prisma.enrollment.findUnique({
      where: { student_id: studentId },
      include: {
        course: {
          include: {
            semesters: true,
          },
        }
        
      },
    });



    if (existingEnrollment) {
      const currentSemesterDetails = existingEnrollment.course.semesters.find(
        semester => semester.semester_id === existingEnrollment.current_semester
      );

      return res.status(200).json({
        success: true,
        enrolled: true,
        courseId: existingEnrollment.course_id,
        status: existingEnrollment.status_id,
        courseName: existingEnrollment.course.course_name,
        enrollmentId: existingEnrollment.enrollment_id, // Added enrollment_id
        currentSemester: existingEnrollment.current_semester, 
        currentSemesterNumber: currentSemesterDetails?.semester_number || null,
      });
    }

    return res.status(200).json({
      success: true,
      enrolled: false,
    });
  } catch (error) {
    console.log("Error checking enrollment status:", error);
    res.status(500).json({
      success: false,
      message: "Error checking enrollment status",
    });
  }
};

export const withdrawEnrollment = async (req, res) => {
  try {
    const userId = req.user.user_id;

    const enrollment = await prisma.enrollment.findUnique({
      where: { student_id: userId },
      include: {
        enrollmentstatus: true,
      },
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    // if(enrollment.status.name !== "Pending"){
    //   return res.status(400).json({
    //     success:false,
    //     message:"You can only withdraw a application with a pending status"
    //   })
    // }

    await prisma.enrollment.delete({
      where: { enrollment_id: enrollment.enrollment_id },
    });

    res.status(200).json({
      success: true,
      message: "Your enrollment application has been successfully withdrawn",
    });
  } catch (error) {
    console.log("Error withdrawing enrollment:", error);
    res.status(500).json({
      success: false,
      message: "Error withdrawing enrollment application",
    });
  }
};

// Cancel a student's enrollment (admin only)
export const cancelEnrollment = async (req, res) => {
  try {
    const { enrollmentId } = req.params;

    // Validate enrollmentId
    if (!enrollmentId) {
      return res.status(400).json({
        success: false,
        message: "Enrollment ID is required",
      });
    }

    // Parse enrollmentId to integer
    const parsedEnrollmentId = parseInt(enrollmentId);
    if (isNaN(parsedEnrollmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enrollment ID format",
      });
    }

    // Check if enrollment exists
    const enrollment = await prisma.enrollment.findUnique({
      where: { enrollment_id: parsedEnrollmentId },
    });

    if (!enrollment) {
      return res.status(404).json({
        success: false,
        message: "Enrollment not found",
      });
    }

    // Delete the enrollment
    await prisma.enrollment.delete({
      where: { enrollment_id: parsedEnrollmentId },
    });

    res.status(200).json({
      success: true,
      message: "Enrollment cancelled successfully",
    });
  } catch (error) {
    console.error("Error cancelling enrollment:", error);
    res.status(500).json({
      success: false,
      message: "Error cancelling enrollment",
    });
  }
};

// Get all enrollments (admin only)
export const getAllEnrollments = async (req, res) => {
  try {
    const enrollments = await prisma.enrollment.findMany({
      include: {
        user: true,
        course: {
          include: { semesters: true },
        },
        enrollmentstatus: true,
      },
    });
    // Attach current semester details
    const enrollmentsWithSemester = enrollments.map((enrollment) => {
      const semester = enrollment.course.semesters.find(
        (sem) => sem.semester_id === enrollment.current_semester
      );
      return {
        ...enrollment,
        semester: semester || null,
      };
    });
    res.status(200).json({
      success: true,
      data: enrollmentsWithSemester,
    });
  } catch (error) {
    console.error("Error getting all enrollments:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching enrollments",
    });
  }
};

// Get enrollment by user (by user_id, email, or username)
export const getEnrollmentByUser = async (req, res) => {
  try {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Query parameter is required (user_id, email, or username)",
      });
    }
    // Try to find user by user_id, email, or username
    let user = null;
    if (!isNaN(query)) {
      user = await prisma.user.findUnique({ where: { user_id: parseInt(query) } });
    }
    if (!user) {
      user = await prisma.user.findUnique({ where: { email: query } });
    }
    if (!user) {
      user = await prisma.user.findUnique({ where: { username: query } });
    }
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }
    // Get enrollment(s) for this user
    const enrollments = await prisma.enrollment.findMany({
      where: { student_id: user.user_id },
      include: {
        user: true,
        course: {
          include: { semesters: true },
        },
        enrollmentstatus: true,
      },
    });
    if (!enrollments.length) {
      return res.status(404).json({
        success: false,
        message: "No enrollments found for this user",
      });
    }
    // Attach current semester details
    const enrollmentsWithSemester = enrollments.map((enrollment) => {
      const semester = enrollment.course.semesters.find(
        (sem) => sem.semester_id === enrollment.current_semester
      );
      return {
        ...enrollment,
        semester: semester || null,
      };
    });
    res.status(200).json({
      success: true,
      data: enrollmentsWithSemester,
    });
  } catch (error) {
    console.error("Error getting enrollment by user:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching enrollment by user",
    });
  }
};
