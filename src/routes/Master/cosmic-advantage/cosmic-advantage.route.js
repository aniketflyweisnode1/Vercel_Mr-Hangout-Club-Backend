const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createCosmicAdvantage,
  getAllCosmicAdvantages,
  getCosmicAdvantageById,
  updateCosmicAdvantage
} = require('../../../controllers/Cosmic_Advantage.Controller');

// Create cosmic advantage (with auth)
router.post('/create', auth, createCosmicAdvantage);

// Get all cosmic advantages (with auth)
router.get('/all', auth, getAllCosmicAdvantages);

// Get cosmic advantage by ID (with auth)
router.get('/:id', auth, getCosmicAdvantageById);

// Update cosmic advantage (with auth)
router.put('/update', auth, updateCosmicAdvantage);

module.exports = router;
