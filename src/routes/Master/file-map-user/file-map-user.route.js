const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createFileMapUser,
  getAllFileMapUsers,
  getFileMapUserById,
  updateFileMapUser
} = require('../../../controllers/File_Map_User.Controller');
const {
  validateCreateFileMapUser,
  validateUpdateFileMapUser,
  handleValidationErrors
} = require('../../../middleware/fileMapUserValidation');

// Create file map user (with auth and validation)
router.post('/create', auth, validateCreateFileMapUser, handleValidationErrors, createFileMapUser);

// Get all file map users (with auth)
router.get('/all', auth, getAllFileMapUsers);

// Get file map user by ID (with auth)
router.get('/:id', auth, getFileMapUserById);

// Update file map user (with auth and validation)
router.put('/update', auth, validateUpdateFileMapUser, handleValidationErrors, updateFileMapUser);

module.exports = router;
