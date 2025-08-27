const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { configureBusboy, handleFileUpload, validateFileSize, validateFileType } = require('../../../middleware/fileUploadMiddleware');
const {
  createFileUpload,
  getAllFileUploads,
  getFileUploadById,
  updateFileUpload,
  getFileUploadsByAuth,
  deleteFileUpload
} = require('../../../controllers/File_Upload.Controller');
const {
  validateCreateFileUpload,
  validateUpdateFileUpload,
  handleValidationErrors
} = require('../../../middleware/fileUploadValidation');

// Configure busboy middleware for file uploads
router.use(configureBusboy());

// Upload file with metadata (alternative POST endpoint)
router.post('/upload', auth, handleFileUpload, validateFileSize, validateFileType, validateCreateFileUpload, handleValidationErrors, createFileUpload);

// Bulk file upload endpoint
router.post('/bulk-upload', auth, handleFileUpload, validateFileSize, validateFileType, createFileUpload);

// Upload with custom folder
router.post('/upload-folder', auth, handleFileUpload, validateFileSize, validateFileType, createFileUpload);

// Get all file uploads (with auth)
router.get('/all', auth, getAllFileUploads);

// Get file uploads by authenticated user (with auth)
router.get('/auth/user', auth, getFileUploadsByAuth);

// Get file upload by ID (with auth)
router.get('/:id', auth, getFileUploadById);

// Update file upload (with auth and validation)
router.put('/update', auth, validateUpdateFileUpload, handleValidationErrors, updateFileUpload);

// Delete file upload (with auth)
router.delete('/:id', auth, deleteFileUpload);

module.exports = router;
