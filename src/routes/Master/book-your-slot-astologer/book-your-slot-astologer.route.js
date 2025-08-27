const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  validateCreateBookSlot,
  validateUpdateBookSlot,
  validateId,
  validateAstologerId
} = require('../../../middleware/bookYourSlotAstologerValidation');
const {
  createBookSlot,
  getAllBookSlots,
  getBookSlotById,
  getBookSlotsByAstologerId,
  getBookSlotsByAuth,
  updateBookSlot
} = require('../../../controllers/Book_your_Slot_Astologer.Controller');

// Create book slot (with auth)
router.post('/create', auth, validateCreateBookSlot, createBookSlot);

// Get all book slots (with auth)
router.get('/all', auth, getAllBookSlots);

// Get book slots by authenticated user (with auth)
router.get('/my-bookings', auth, getBookSlotsByAuth);

// Get book slots by astologer ID (with auth)
router.get('/astologer/:astologerId', auth, validateAstologerId, getBookSlotsByAstologerId);

// Get book slot by ID (with auth)
router.get('/:id', auth, validateId, getBookSlotById);

// Update book slot (with auth)
router.put('/update', auth, validateUpdateBookSlot, updateBookSlot);

module.exports = router;
