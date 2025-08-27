const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { createTicketValidation, updateTicketValidation, replyTicketValidation } = require('../../../middleware/ticketsValidation');
const {
  createTicket,
  updateTicket,
  getTicketById,
  getAllTickets,
  replyTicket
} = require('../../../controllers/Tickets.Controller');

// Create new ticket (with auth and validation) 2025-08-19
router.post('/create', auth, createTicketValidation, createTicket);

// Update ticket (with auth and validation) 2025-08-19
router.put('/update', auth, updateTicketValidation, updateTicket);

// Get ticket by ID (with auth) 2025-08-19
router.get('/get/:id', auth, getTicketById);

// Get all tickets (with auth) 2025-08-19
router.get('/get-all', auth, getAllTickets);

// Reply to ticket (with auth and validation) 2025-08-19  
router.post('/reply', auth, replyTicketValidation, replyTicket);

module.exports = router;
