const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  validateCreateCallType,
  validateUpdateCallType,
  validateId
} = require('../../../middleware/callTypeValidation');
const {
  createCallType,
  getAllCallTypes,
  getCallTypeById,
  updateCallType
} = require('../../../controllers/Call_type.Controller');

// Create call type (with auth)
router.post('/create', auth, validateCreateCallType, createCallType);

// Get all call types (with auth)
router.get('/all', auth, getAllCallTypes);

// Get call type by ID (with auth)
router.get('/:id', auth, validateId, getCallTypeById);

// Update call type (with auth)
router.put('/update', auth, validateUpdateCallType, updateCallType);

module.exports = router;
