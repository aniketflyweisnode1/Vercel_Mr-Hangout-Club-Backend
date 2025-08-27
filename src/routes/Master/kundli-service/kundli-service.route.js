const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createKundliService,
  getAllKundliServices,
  getKundliServiceById,
  updateKundliService
} = require('../../../controllers/Kundli_service.Controller');

// Create kundli service (with auth)
router.post('/create', auth, createKundliService);

// Get all kundli services (with auth)
router.get('/all', auth, getAllKundliServices);

// Get kundli service by ID (with auth)
router.get('/:id', auth, getKundliServiceById);

// Update kundli service (with auth)
router.put('/update', auth, updateKundliService);

module.exports = router;
