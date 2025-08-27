const express = require('express');
const router = express.Router();
const levelNextUserController = require('../../../controllers/Level_Next_user.Controller');
const levelNextUserValidation = require('../../../middleware/levelNextUserValidation');
const { auth } = require('../../../middleware/authMiddleware');

const {
  validateCreateLevelNextUser,
  validateUpdateLevelNextUser,
  handleValidationErrors
} = levelNextUserValidation;

const {
  createLevelNextUser,
  getAllLevelNextUsers,
  getLevelNextUserById,
  updateLevelNextUser,
  deleteLevelNextUser,
  softDeleteLevelNextUser
} = levelNextUserController;

// Create a new level next user mapping 2025-08-11
router.post('/create', auth, validateCreateLevelNextUser, handleValidationErrors, createLevelNextUser);

// Get all level next user mappings 2025-08-11
router.get('/getall',  getAllLevelNextUsers);

// Get level next user mapping by ID 2025-08-11
router.get('/getbyid/:id',  getLevelNextUserById);

// Update level next user mapping 2025-08-11
router.put('/update', auth, validateUpdateLevelNextUser, handleValidationErrors, updateLevelNextUser);

// Delete level next user mapping 2025-08-11
router.delete('/delete/:id', auth, deleteLevelNextUser);

// Soft delete level next user mapping (deactivate) 2025-08-11
router.patch('/:id/deactivate', auth, softDeleteLevelNextUser);

module.exports = router;
