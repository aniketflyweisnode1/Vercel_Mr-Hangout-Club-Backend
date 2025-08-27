const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createCosmicAdvantagePlanMapUser,
  getAllCosmicAdvantagePlanMapUsers,
  getCosmicAdvantagePlanMapUserById,
  updateCosmicAdvantagePlanMapUser
} = require('../../../controllers/Cosmic_Advantage_Plan_Map_user.Controller');

// Create cosmic advantage plan map user (with auth)
router.post('/create', auth, createCosmicAdvantagePlanMapUser);

// Get all cosmic advantage plan map users (with auth)
router.get('/all', auth, getAllCosmicAdvantagePlanMapUsers);

// Get cosmic advantage plan map user by ID (with auth)
router.get('/:id', auth, getCosmicAdvantagePlanMapUserById);

// Update cosmic advantage plan map user (with auth)
router.put('/update', auth, updateCosmicAdvantagePlanMapUser);

module.exports = router;
