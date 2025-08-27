const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createAdviceType,
  getAllAdviceTypes,
  getAdviceTypeById,
  updateAdviceType,
  deleteAdviceType,
  softDeleteAdviceType
} = require('../../../controllers/Advice_type.Controller');
const {
  validateCreateAdviceType,
  validateUpdateAdviceType,
  handleValidationErrors
} = require('../../../middleware/adviceTypeValidation');

// Create advice type (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateAdviceType, handleValidationErrors, createAdviceType);

// Get all advice types (with auth) 2025-08-13
router.get('/all', auth, getAllAdviceTypes);

// Get advice type by ID (with auth) 2025-08-13
router.get('/:id', auth, getAdviceTypeById);

// Update advice type (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateAdviceType, handleValidationErrors, updateAdviceType);

// Delete advice type (with auth) 2025-08-13
router.delete('/:id', auth, deleteAdviceType);

// Soft delete advice type (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteAdviceType);

module.exports = router;
