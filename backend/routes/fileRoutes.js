import express from 'express';
import { uploadFile, getAllFiles, getFileById, downloadFile, deleteFile } from '../controllers/fileController.js';
import upload from '../config/multerConfig.js';
import { verifyToken } from '../middleware/auth.middleware.js';

const router = express.Router();

// Upload file
router.post('/upload', verifyToken, upload.single('file'), uploadFile);

// Get all files
router.get('/', verifyToken, getAllFiles);

// Get file by ID
router.get('/:id', verifyToken, getFileById);

// Download file
router.get('/:id/download', verifyToken, downloadFile);

// Delete file
router.delete('/:id', verifyToken, deleteFile);

export default router; 