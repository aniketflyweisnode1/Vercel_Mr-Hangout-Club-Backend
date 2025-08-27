const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { createTicketsTypeValidation, updateTicketsTypeValidation } = require('../../../middleware/ticketsTypeValidation');
const {
  createTicketsType,
  updateTicketsType,
  getTicketsTypeById,
  getAllTicketsTypes
} = require('../../../controllers/Tickets_type.Controller');

// Create new tickets type (with auth and validation) 2025-08-19
router.post('/create', auth, createTicketsTypeValidation, createTicketsType);

// Update tickets type (with auth and validation) 2025-08-19
router.put('/update', auth, updateTicketsTypeValidation, updateTicketsType);

// Get tickets type by ID (with auth) 2025-08-19
router.get('/get/:id', auth, getTicketsTypeById);

// Get all tickets types (with auth) 2025-08-19
router.get('/get-all', auth, getAllTicketsTypes);

module.exports = router;
