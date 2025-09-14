import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

export const checkSemesterAccess = async (req, res, next) => {
    try {
        const userId = req.user.user_id;
        const resourceSemester = parseInt(req.params.semester);

        // Get user's enrollment with current semester
        const enrollment = await prisma.enrollment.findUnique({
            where: { student_id: userId },
            include: { course: true }
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "You are not enrolled in any course"
            });
        }

        // Check if the resource semester is within allowed range
        if (resourceSemester > enrollment.current_semester) {
            return res.status(403).json({
                success: false,
                message: "You don't have access to resources from higher semesters",
                current_semester: enrollment.current_semester,
                requested_semester: resourceSemester
            });
        }

        // Add enrollment info to request for later use
        req.enrollment = enrollment;
        next();
    } catch (error) {
        console.error('Error in semester access check:', error);
        res.status(500).json({
            success: false,
            message: "Error checking semester access"
        });
    }
};

