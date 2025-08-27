const express = require('express');
const router = express.Router();
const {
  createRole,
  getAllRoles,
  getRoleById,
  updateRole,
  deleteRole,
  softDeleteRole
} = require('../../../controllers/Role.Controller.js');
const {
  validateCreateRole,
  validateUpdateRole,
  handleValidationErrors
} = require('../../../middleware/roleValidation');
const { auth } = require('../../../middleware/authMiddleware');

// Create a new role (requires auth) 2025-08-11
router.post('/create', auth, validateCreateRole, handleValidationErrors, createRole);

// Get all roles with pagination and search (requires auth) 2025-08-11
router.get('/getall',  getAllRoles);

// Get role by ID (requires auth) 2025-08-11
router.get('/getbyid/:id',  getRoleById);

// Update role (requires auth) 2025-08-11
router.put('/update', auth, validateUpdateRole, handleValidationErrors, updateRole);

  // Delete role (hard delete) (requires auth) 2025-08-11
router.delete('/delete/:id', auth, deleteRole);

// Soft delete role (deactivate) (requires auth) 2025-08-11
router.patch('/:id/deactivate', auth, softDeleteRole);

module.exports = router;
