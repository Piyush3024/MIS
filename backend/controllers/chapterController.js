import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const createChapter = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { chapter_name, chapter_number, description } = req.body;
    const userId = req.user.user_id;
    console.log(subjectId);

    const subject = await prisma.subject.findUnique({
      where: { subject_id: parseInt(subjectId) },
    });

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: "Subject not found",
      });
    }

    const chapter = await prisma.chapter.create({
      data: {
        chapter_name,
        chapter_number: parseInt(chapter_number),
        description,
        created_by: userId,
        subject_id: parseInt(subjectId),
        updated_at: new Date(),
      },
      include: {
        subjects: {
          // select: {
          //   subject_id: true,
          // },
          include: {
            semester: {
              include: {
                course: true,
              },
            },
          },
        },
        user_chapter_created_byTouser:true,
       
      },
    });

    res.status(201).json({
      success: true,
      message: "Chapter created successfully",
      data: chapter,
    });
  } catch (error) {
    console.error("Error in createChapter:", error);
    res.status(500).json({
      success: false,
      message: "Error creating chapter",
      error: error.message,
    });
  }
};

export const updateChapter = async (req, res) => {
  try {
    const { chapterId } = req.params;
    const { chapter_name, chapter_number, description } = req.body;

    const chapterNumberInt = parseInt(chapter_number);

    if (isNaN(chapterNumberInt)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chapter_number. It must be an integer.",
      });
    }

    const existingChapter = await prisma.chapter.findUnique({
      where: { chapter_id: parseInt(chapterId) },
    });

    if (!existingChapter) {
      return res.status(404).json({
        success: false,
        message: "Chapter not found",
      });
    }

    const chapter = await prisma.chapter.update({
      where: { chapter_id: parseInt(chapterId) },
      data: {
        chapter_name,
        chapter_number: chapterNumberInt,
        description,
      },
      include: {
        subjects: {
          include: {
            semester: {
              include: {
                course: true,
              },
            },
          },
        },
      },
    });

    res.json({
      success: true,
      message: "Chapter updated successfully",
      data: chapter,
    });
  } catch (error) {
    console.error("Error in updateChapter:", error);
    res.status(500).json({
      success: false,
      message: "Error updating chapter",
      error: error.message,
    });
  }
};

export const deleteChapter = async (req, res) => {
  try {
    const { chapterId } = req.params;

    await prisma.chapter.delete({
      where: { chapter_id: parseInt(chapterId) },
    });

    res.json({
      success: true,
      message: "Chapter deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteChapter:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting chapter",
      error: error.message,
    });
  }
};

export const getChapters = async (req, res) => {
  try {
    const { subjectId } = req.params;

    const chapters = await prisma.chapter.findMany({
      where: {
        subject_id: parseInt(subjectId),
      },
      include: {
        topic: true,
        user_userchapters: {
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
      data: chapters,
    });
  } catch (error) {
    console.error("Error in getChapters:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching chapters",
      error: error.message,
    });
  }
};

export const getChapterById = async (req, res) => {
  try {
    const { chapterId } = req.params;

    const chapter = await prisma.chapter.findUnique({
      where: { chapter_id: parseInt(chapterId) },
      include: {
        subjects: {
          include: {
            semester: {
              include: {
                course: true,
              },
            },
          },
        },
        topic: true,
        user_userchapters: {
          select: {
            user_id: true,
            full_name: true,
            email: true,
            username: true,
          },
        },
      },
    });

    if (!chapter) {
      return res.status(404).json({
        success: false,
        message: "Chapter not found",
      });
    }

    res.json({
      success: true,
      data: chapter,
    });
  } catch (error) {
    console.error("Error in getChapterById:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching chapter",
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
        chapters: {
          include: {
            topic: true,
          },
        },
        user_userchapters: {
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

export const getAllChapters = async (req, res) => {
  try {
    const chapters = await prisma.chapter.findMany({
      include: {
        subjects: {
          select: {
            subject_id: true,
            subject_name: true,
            semester: {
              select: {
                semester_id: true,
                semester_name: true,
                course: {
                  select: {
                    course_id: true,
                    course_name: true,
                  },
                },
              },
            },
          },
        },
        topic: true, // Include topic if needed
      },
    });

    res.status(200).json({
      success: true,
      data: chapters,
    });
  } catch (error) {
    console.error("Error in getAllChapters:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching chapters",
      error: error.message,
    });
  }
};

export const getChapterTitles = async (req, res) => {
  try {
    const { chapterIds } = req.body; // Expect an array of course IDs in the request body

    if (!Array.isArray(chapterIds) || chapterIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid or empty chapterIds array",
      });
    }

    // Fetch course titles for the given course IDs
    const chapterTitles = await prisma.chapter.findMany({
      where: {
        chapter_id: {
          in: chapterIds,
        },
      },
      select: {
        chapter_id: true,
        chapter_name: true,
      },
    });

    res.status(200).json({
      success: true,
      data: chapterTitles,
    });
  } catch (error) {
    console.error("Error in getChapterTitles:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching chapter titles",
      error: error.message,
    });
  }
};
