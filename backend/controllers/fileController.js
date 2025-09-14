import { PrismaClient } from "@prisma/client";
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

// Upload a file
export const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded"
      });
    }

    const fileData = {
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      path: req.file.path
    };

    // Save file metadata to database
    const file = await prisma.studymaterial.create({
      data: {
        title: fileData.originalname,
        file_path: fileData.path,
        file_type: fileData.mimetype,
        file_size: fileData.size,
        material_type_id: req.body.material_type_id,
        topic_id: req.body.topic_id
      }
    });

    res.status(201).json({
      success: true,
      message: "File uploaded successfully",
      data: file
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    res.status(500).json({
      success: false,
      message: "Error uploading file"
    });
  }
};

// Get all files
export const getAllFiles = async (req, res) => {
  try {
    const files = await prisma.studymaterial.findMany({
      include: {
        materialtype: true,
        topic: true
      }
    });

    res.status(200).json({
      success: true,
      data: files
    });
  } catch (error) {
    console.error("Error getting files:", error);
    res.status(500).json({
      success: false,
      message: "Error getting files"
    });
  }
};

// Get file by ID
export const getFileById = async (req, res) => {
  try {
    const file = await prisma.studymaterial.findUnique({
      where: { material_id: parseInt(req.params.id) },
      include: {
        materialtype: true,
        topic: true
      }
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found"
      });
    }

    res.status(200).json({
      success: true,
      data: file
    });
  } catch (error) {
    console.error("Error getting file:", error);
    res.status(500).json({
      success: false,
      message: "Error getting file"
    });
  }
};

// Download file
export const downloadFile = async (req, res) => {
  try {
    const file = await prisma.studymaterial.findUnique({
      where: { material_id: parseInt(req.params.id) }
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found"
      });
    }

    const filePath = path.join(process.cwd(), file.file_path);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "File not found on server"
      });
    }

    res.download(filePath, file.title);
  } catch (error) {
    console.error("Error downloading file:", error);
    res.status(500).json({
      success: false,
      message: "Error downloading file"
    });
  }
};

// Delete file
export const deleteFile = async (req, res) => {
  try {
    const file = await prisma.studymaterial.findUnique({
      where: { material_id: parseInt(req.params.id) }
    });

    if (!file) {
      return res.status(404).json({
        success: false,
        message: "File not found"
      });
    }

    // Delete file from filesystem
    const filePath = path.join(process.cwd(), file.file_path);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await prisma.studymaterial.delete({
      where: { material_id: parseInt(req.params.id) }
    });

    res.status(200).json({
      success: true,
      message: "File deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting file:", error);
    res.status(500).json({
      success: false,
      message: "Error deleting file"
    });
  }
}; 