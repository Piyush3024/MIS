import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export const createTopic = async (req, res) => {
  try {
    const { chapterId } = req.params;
    const { topic_name, topic_number, description } = req.body;
    const userId = req.user.user_id;

    const chapterIdInt = parseInt(chapterId);

    if (isNaN(chapterIdInt)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chapterId. It must be a valid integer.",
      });
    }

    const chapter = await prisma.chapter.findUnique({
      where: { chapter_id: parseInt(chapterId) },
    });

    if (!chapter) {
      return res.status(404).json({
        success: false,
        message: "Chapter not found",
      });
    }

    const topic = await prisma.topic.create({
      data: {
        topic_name,
        topic_number: parseInt(topic_number),
        description,
        created_by: userId,
        chapter_id: parseInt(chapterId),
        updated_at: new Date(),
      },
      include: {
        chapter: {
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
        },
        user_topic_created_byTouser: true,
      },
    });

    res.status(201).json({
      success: true,
      message: "Topic created successfully",
      data: topic,
    });
  } catch (error) {
    console.error("Error in createTopic:", error);
    res.status(500).json({
      success: false,
      message: "Error creating topic",
      error: error.message,
    });
  }
};

export const updateTopic = async (req, res) => {
  try {
    const { topicId } = req.params;
    const { topic_name, topic_number, description } = req.body;

    const topic = await prisma.topic.update({
      where: { topic_id: parseInt(topicId) },
      data: {
        topic_name,
        topic_number: parseInt(topic_number),
        description,
      },
      include: {
        chapter: {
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
        },
      },
    });

    res.json({
      success: true,
      message: "Topic updated successfully",
      data: topic,
    });
  } catch (error) {
    console.error("Error in updateTopic:", error);
    res.status(500).json({
      success: false,
      message: "Error updating topic",
      error: error.message,
    });
  }
};

export const deleteTopic = async (req, res) => {
  try {
    const { topicId } = req.params;

    await prisma.topic.delete({
      where: { topic_id: parseInt(topicId) },
    });

    res.json({
      success: true,
      message: "Topic deleted successfully",
    });
  } catch (error) {
    console.error("Error in deleteTopic:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting topic",
      error: error.message,
    });
  }
};

export const getTopics = async (req, res) => {
  try {
    const { chapterId } = req.params;

    const topics = await prisma.topic.findMany({
      where: {
        chapter_id: parseInt(chapterId),
      },
      include: {
        studymaterial: true,  // Changed from studyMaterials to materials
        user_topic_created_byTouser: {
          select: {
            user_id: true,
            full_name: true,
            email: true,
            username: true,
          },
        },
        chapter: true  // Include chapter information if needed
      },
    });

    res.json({
      success: true,
      data: topics,
    });
  } catch (error) {
    console.error("Error in getTopics:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching topics",
      error: error.message,
    });
  }
};

export const getTopicById = async (req, res) => {
  try {
    const { topicId } = req.params;

    const topic = await prisma.topic.findUnique({
      where: { topic_id: parseInt(topicId) },
      include: {
        chapter: {
          include: {
            subjects: {
              include: {
                semester: {
                  include: {
                    course: true, // Ensure this block is properly closed
                  },
                },
              },
            },
          },
        },
        studyMaterials: true,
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

    if (!topic) {
      return res.status(404).json({
        success: false,
        message: "Topic not found",
      });
    }

    res.json({
      success: true,
      data: topic,
    });
  } catch (error) {
    console.error("Error in getTopicById:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching topic",
      error: error.message,
    });
  }
};

export const getAllTopics = async (req, res) => {
  try {
    const topics = await prisma.topic.findMany({
      include: {
        chapter: {
          select: {
            chapter_id: true,
            chapter_name: true,
            chapter_number: true,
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
          },
        },
        user_topic_created_byTouser: {
          select: {
            user_id: true,
            full_name: true,
            email: true,
            username: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      data: topics,
    });
  } catch (error) {
    console.error("Error in getAllTopics:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching topics",
      error: error.message,
    });
  }
};
