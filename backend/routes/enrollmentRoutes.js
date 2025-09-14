import express from 'express'
const router = express.Router();
import { verifyToken, isSuperAdmin } from '../middleware/auth.middleware.js';

import {
    selfEnroll,
    updateEnrollmentStatus,
    getPendingEnrollments,
    getUserEnrollmentStatus,
    getCourseEnrollments,
    getStudentsBySemester,
    getSemesterDistribution,
    enrollStudent,
    upgradeStudentSemester,
    checkEnrollmentStatus,
    withdrawEnrollment,
    cancelEnrollment,
    getAllEnrollments,
    getEnrollmentByUser
} from '../controllers/enrollmentController.js'

// Apply authentication middleware to all routes
router.use(verifyToken);

// Student routes
router.post('/self-enroll', selfEnroll);
router.get('/my-status', getUserEnrollmentStatus);

// Admin routes
router.post('/enroll', enrollStudent);
router.post('/:enrollmentId/status', isSuperAdmin, updateEnrollmentStatus);
router.get('/pending', isSuperAdmin, getPendingEnrollments);
router.get('/course/:courseId', isSuperAdmin, getCourseEnrollments);
router.get('/course/:courseId/semester/:semester', isSuperAdmin, getStudentsBySemester);
router.get('/course/:courseId/distribution', isSuperAdmin, getSemesterDistribution);
router.put('/:enrollmentId/upgrade', isSuperAdmin, upgradeStudentSemester);
router.get('/status', verifyToken, checkEnrollmentStatus);
router.delete('/withdraw', verifyToken, withdrawEnrollment);
router.delete('/:enrollmentId/cancel', isSuperAdmin, cancelEnrollment);
router.get('/all', isSuperAdmin, getAllEnrollments);
router.get('/by-user', isSuperAdmin, getEnrollmentByUser);
export default router;