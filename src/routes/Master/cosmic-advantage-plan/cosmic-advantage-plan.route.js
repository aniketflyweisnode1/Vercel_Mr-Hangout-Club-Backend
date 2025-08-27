const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createCosmicAdvantagePlan,
  getAllCosmicAdvantagePlans,
  getCosmicAdvantagePlanById,
  updateCosmicAdvantagePlan
} = require('../../../controllers/Cosmic_Advantage_Plan.Controller');

// Create cosmic advantage plan (with auth)
router.post('/create', auth, createCosmicAdvantagePlan);

// Get all cosmic advantage plans (with auth)
router.get('/all', auth, getAllCosmicAdvantagePlans);

// Get cosmic advantage plan by ID (with auth)
router.get('/:id', auth, getCosmicAdvantagePlanById);

// Update cosmic advantage plan (with auth)
router.put('/update', auth, updateCosmicAdvantagePlan);

module.exports = router;
