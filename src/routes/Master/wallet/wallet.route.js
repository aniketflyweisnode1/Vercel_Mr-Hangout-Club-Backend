const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createWallet,
  getAllWallets,
  getWalletById,
  getWalletsByUserId,
  updateWallet,
  deleteWallet,
  softDeleteWallet
} = require('../../../controllers/Wallet.Controller');
const {
  validateCreateWallet,
  validateUpdateWallet,
  handleValidationErrors
} = require('../../../middleware/walletValidation');

// Create wallet (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateWallet, handleValidationErrors, createWallet);

// Get all wallets (with auth) 2025-08-13
router.get('/all', auth, getAllWallets);

// Get wallet by ID (with auth) 2025-08-13
router.get('/:id', auth, getWalletById);

// Get wallets by user ID (with auth) 2025-08-13
router.get('/user/:user_id', auth, getWalletsByUserId);

// Update wallet (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateWallet, handleValidationErrors, updateWallet);

// Delete wallet (with auth) 2025-08-13
router.delete('/:id', auth, deleteWallet);

// Soft delete wallet (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteWallet);

module.exports = router;
