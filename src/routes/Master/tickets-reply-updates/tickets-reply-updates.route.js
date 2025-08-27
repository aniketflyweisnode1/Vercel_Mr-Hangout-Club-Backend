const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { updateReplyValidation } = require('../../../middleware/ticketsReplyUpdatesValidation');
const {
  updateReply,
  getReplyById,
  getAllReplies,
  getRepliesByTicketId
} = require('../../../controllers/Tickets_Reply_Updates.Controller');

  // Update reply (with auth and validation) 2025-08-19
router.put('/update', auth, updateReplyValidation, updateReply);

// Get reply by ID (with auth) 2025-08-19
router.get('/get/:id', auth, getReplyById);

// Get all replies (with auth) 2025-08-19
router.get('/get-all', auth, getAllReplies);

// Get replies by ticket ID (with auth) 2025-08-19
router.get('/get-by-ticket/:ticketId', auth, getRepliesByTicketId);

module.exports = router;
