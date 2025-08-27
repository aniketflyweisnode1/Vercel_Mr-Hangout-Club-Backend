const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createAdviceTypeMap,
  getAllAdviceTypeMaps,
  getAdviceTypeMapById,
  getAdviceTypeMapsByUserId,
  updateAdviceTypeMap,
  deleteAdviceTypeMap,
  softDeleteAdviceTypeMap
} = require('../../../controllers/Advice_Type_Map.Controller');
const {
  validateCreateAdviceTypeMap,
  validateUpdateAdviceTypeMap,
  handleValidationErrors
} = require('../../../middleware/adviceTypeMapValidation');

// Create advice type map (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateAdviceTypeMap, handleValidationErrors, createAdviceTypeMap);

// Get all advice type maps (with auth) 2025-08-13
router.get('/all', auth, getAllAdviceTypeMaps);

// Get advice type map by ID (with auth) 2025-08-13
router.get('/:id', auth, getAdviceTypeMapById);

// Get advice type maps by user ID (with auth) 2025-08-13
router.get('/user/:user_id', auth, getAdviceTypeMapsByUserId);

// Update advice type map (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateAdviceTypeMap, handleValidationErrors, updateAdviceTypeMap);

// Delete advice type map (with auth) 2025-08-13
router.delete('/:id', auth, deleteAdviceTypeMap);

// Soft delete advice type map (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteAdviceTypeMap);

module.exports = router;
