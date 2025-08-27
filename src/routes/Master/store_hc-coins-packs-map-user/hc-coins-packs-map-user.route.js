const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { createCoinsPacksMapUserValidation, updateCoinsPacksMapUserValidation } = require('../../../middleware/hcCoinsPacksMapUserValidation');
const {
  createCoinsPackMapUser,
  updateCoinsPackMapUser,
  getCoinsPackMapUserById,
  getAllCoinsPackMapUsers
} = require('../../../controllers/Hc_Coins_Packs_Map_User.Controller');

// Create new coins pack map user (with auth and validation)
router.post('/create', auth, createCoinsPacksMapUserValidation, createCoinsPackMapUser);

// Update coins pack map user (with auth and validation)
router.put('/update', auth, updateCoinsPacksMapUserValidation, updateCoinsPackMapUser);

// Get coins pack map user by ID (with auth)
router.get('/get/:id', auth, getCoinsPackMapUserById);

// Get all coins pack map users (with auth)
router.get('/get-all', auth, getAllCoinsPackMapUsers);

module.exports = router;
