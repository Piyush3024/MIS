import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const createSubject = async (req, res) => {
  try {
    const { semesterId } = req.params;
    const { subject_name, subject_code, description } = req.body;
    const userId = req.user.user_id; // Get the authenticated user's ID

    // First check if the semester exists
    const semester = await prisma.semester.findUnique({
      where: { semester_id: parseInt(semesterId) },
    });

    if (!semester) {
      return res.status(404).json({
        success: false,
        message: "Semester not found",
      });
    }

    const subject = await prisma.subject.create({
      data: {
        subject_name,
        subject_code,
        description,
        semester_id: parseInt(semesterId),
        created_by: userId,
      },
      include: {
        semester: {
          include: {
            course: true,
          },
        },
        creator: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Subject created successfully",
      data: subject,
    });
  } catch (error) {
    console.error("Error in createSubject:", error);
    res.status(500).json({
      success: false,
      message: "Error creating subject",
      error: error.message,
    });
  }
};

export const updateSubject = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { subject_name, subject_code } = req.body;

    const subject = await prisma.subject.update({
      where: { subject_id: parseInt(subjectId) },
      data: {
        subject_name,
        subject_code,
      },
      include: {
        semester: {
          include: {
            course: true,
          },
        },
      },
    });

    res.json({
      success: true,
      message: "Subject updated successfully",
      data: subject,
    });
  } catch (error) {
    console.error("Error in updateSubject:", error);
    res.status(500).json({
      success: false,
      message: "Error updating subject",
      error: error.message,
    });
  }
};

export const deleteSubject = async (req, res) => {
  try {
    const { subjectId } = req.params;

    await prisma.subject.delete({
      where: { subject_id: parseInt(subjectId) },
    });

    res.json({
      success: true,
      message: "Subject deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteSubject:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting subject",
      error: error.message,
    });
  }
};

export const getSubjects = async (req, res) => {
  try {
    const { semesterId } = req.params;

    const subjects = await prisma.subject.findMany({
      where: {
        semester_id: parseInt(semesterId),
      },
      include: {
        chapter: {
          include: {
            topic: true,
          },
        },
        creator: {
          select: {
            user_id: true,
            full_name: true,
            email: true,
            username: true,
          },
        },
      },
    });

    res.json({
      success: true,
      data: subjects,
    });
  } catch (error) {
    console.error("Error in getSubjects:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching subjects",
      error: error.message,
    });
  }
};

export const getSubjectById = async (req, res) => {
  try {
    const { subjectId } = req.params;

    const subject = await prisma.subject.findUnique({
      where: { subject_id: parseInt(subjectId) },
      include: {
        semester: {
          include: {
            course: true,

          },
        },
        chapter: {
          include: {
            topic: true,
          },
        },
        creator: {
          select: {
            user_id: true,
            full_name: true,

            email: true,
            username: true,
          },
        },
      },
    });

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    res.json({
      success: true,
      data: subject,
    });
  } catch (error) {
    console.error("Error in getSubjectById:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching subject",
      error: error.message,
    });
  }
};

export const getAllSubjects = async (req, res) => {
  try {
    const subjects = await prisma.subject.findMany({
      include: {
        semester: {
          include: {
            course: true, // Include course details
          },
        },
        chapter: true, // Include chapter if needed
      },
    });

    // Map the course_id to the subject level for easier access in the frontend
    const subjectsWithCourseId = subjects.map((subject) => ({
      ...subject,
      course_id: subject.semester.course.course_id, // Add course_id to the subject object
    }));

    res.status(200).json({
      success: true,
      data: subjectsWithCourseId,
    });
  } catch (error) {
    console.error("Error in getAllSubjects:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching subjects",
      error: error.message,
    });
  }
};

export const getSubjectTitles = async (req, res) => {
  try {
    const { subjectIds } = req.body; // Expect an array of course IDs in the request body

    if (!Array.isArray(subjectIds) || subjectIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or empty subjectIds array",
      });
    }

    // Fetch course titles for the given course IDs
    const subjectTitles = await prisma.subject.findMany({
      where: {
        subject_id: {
          in: subjectIds,
        },
      },
      select: {
        subject_id: true,
        subject_name: true,
      },
    });

    res.status(200).json({
      success: true,
      data: subjectTitles,
    });
  } catch (error) {
    console.error("Error in getSubjectTitles:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching subject titles",
      error: error.message,
    });
  }
};
