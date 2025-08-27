const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  validateCreateScheduleCall,
  validateUpdateScheduleCall,
  validateId,
  validateAstologerId,
  validateScheduleCallId
} = require('../../../middleware/scheduleCallValidation');
const {
  createScheduleCall,
  getAllScheduleCalls,
  getScheduleCallById,
  getScheduleCallsByAstologerId,
  getScheduleCallsByAuth,
  updateScheduleCall,
  getAssociatedBookSlot
} = require('../../../controllers/Schedule_Call.Controller');

// Create schedule call (with auth)
router.post('/create', auth, validateCreateScheduleCall, createScheduleCall);

// Get all schedule calls (with auth)
router.get('/all', auth, getAllScheduleCalls);

// Get schedule calls by authenticated user (with auth)
router.get('/my-schedules', auth, getScheduleCallsByAuth);

// Get schedule calls by astologer ID (with auth)
router.get('/astologer/:astologerId', auth, validateAstologerId, getScheduleCallsByAstologerId);

// Get schedule call by ID (with auth)
router.get('/:id', auth, validateId, getScheduleCallById);

// Update schedule call (with auth)
router.put('/update', auth, validateUpdateScheduleCall, updateScheduleCall);

// Get associated book slot for a schedule call (with auth)
router.get('/:scheduleCallId/book-slot', auth, validateScheduleCallId, getAssociatedBookSlot);

module.exports = router;
