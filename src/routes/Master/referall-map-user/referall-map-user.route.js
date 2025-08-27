const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createReferallMapUser,
  getAllReferallMapUsers,
  getReferallMapUserById,
  getReferallMapUserByUserId,
  updateReferallMapUser,
  deleteReferallMapUser,
  softDeleteReferallMapUser
} = require('../../../controllers/Referall_map_user.Controller');
const {
  validateCreateReferallMapUser,
  validateUpdateReferallMapUser,
  handleValidationErrors
} = require('../../../middleware/referallMapUserValidation');

// Create referral map user (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateReferallMapUser, handleValidationErrors, createReferallMapUser);

// Get all referral map users (with auth) 2025-08-13
router.get('/all', auth, getAllReferallMapUsers);

// Get referral map user by ID (with auth) 2025-08-13
router.get('/:id', auth, getReferallMapUserById);

// Get referral map user by user ID (with auth) 2025-08-13
router.get('/user/:user_id', auth, getReferallMapUserByUserId);

// Update referral map user (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateReferallMapUser, handleValidationErrors, updateReferallMapUser);

// Delete referral map user (with auth) 2025-08-13
router.delete('/:id', auth, deleteReferallMapUser);

// Soft delete referral map user (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteReferallMapUser);

module.exports = router;
