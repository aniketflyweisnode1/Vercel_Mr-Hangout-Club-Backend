const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createKundliPlanMapUser,
  getAllKundliPlanMapUsers,
  getKundliPlanMapUserById,
  updateKundliPlanMapUser
} = require('../../../controllers/Kundli_Plan_Map_user.Controller');

// Create kundli plan map user (with auth)
router.post('/create', auth, createKundliPlanMapUser);

// Get all kundli plan map users (with auth)
router.get('/all', auth, getAllKundliPlanMapUsers);

// Get kundli plan map user by ID (with auth)
router.get('/:id', auth, getKundliPlanMapUserById);

// Update kundli plan map user (with auth)
router.put('/update', auth, updateKundliPlanMapUser);

module.exports = router;
