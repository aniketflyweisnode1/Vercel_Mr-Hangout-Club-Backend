const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createWalletType,
  getAllWalletTypes,
  getWalletTypeById,
  updateWalletType,
  deleteWalletType,
  softDeleteWalletType
} = require('../../../controllers/WalletType.Controller');
const {
  validateCreateWalletType,
  validateUpdateWalletType,
  handleValidationErrors
} = require('../../../middleware/walletTypeValidation');

// Create wallet type (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateWalletType, handleValidationErrors, createWalletType);

// Get all wallet types (with auth) 2025-08-13
router.get('/all', auth, getAllWalletTypes);

// Get wallet type by ID (with auth) 2025-08-13
router.get('/:id', auth, getWalletTypeById);

// Update wallet type (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateWalletType, handleValidationErrors, updateWalletType);

// Delete wallet type (with auth) 2025-08-13
router.delete('/:id', auth, deleteWalletType);

// Soft delete wallet type (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteWalletType);

module.exports = router;
