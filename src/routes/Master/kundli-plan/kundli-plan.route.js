const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createKundliPlan,
  getAllKundliPlans,
  getKundliPlanById,
  updateKundliPlan
} = require('../../../controllers/Kundli_Plan.Controller');

// Create kundli plan (with auth)
router.post('/create', auth, createKundliPlan);

// Get all kundli plans (with auth)
router.get('/all', auth, getAllKundliPlans);

// Get kundli plan by ID (with auth)
router.get('/:id', auth, getKundliPlanById);

// Update kundli plan (with auth)
router.put('/update', auth, updateKundliPlan);

module.exports = router;
