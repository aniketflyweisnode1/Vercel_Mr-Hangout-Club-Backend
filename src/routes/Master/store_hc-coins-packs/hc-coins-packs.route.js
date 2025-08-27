const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { createCoinsPacksValidation, updateCoinsPacksValidation } = require('../../../middleware/hcCoinsPacksValidation');
const {
  createCoinsPack,
  updateCoinsPack,
  getCoinsPackById,
  getAllCoinsPacks
} = require('../../../controllers/Hc_Coins_Packs.Controller');

// Create new coins pack (with auth and validation)
router.post('/create', auth, createCoinsPacksValidation, createCoinsPack);

// Update coins pack (with auth and validation)
router.put('/update', auth, updateCoinsPacksValidation, updateCoinsPack);

// Get coins pack by ID (with auth)
router.get('/get/:id', auth, getCoinsPackById);

// Get all coins packs (with auth)
router.get('/get-all', auth, getAllCoinsPacks);

module.exports = router;
