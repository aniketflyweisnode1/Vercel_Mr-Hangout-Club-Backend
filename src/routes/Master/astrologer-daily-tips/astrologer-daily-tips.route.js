const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  createAstrologerDailyTip,
  getAllAstrologerDailyTips,
  getAstrologerDailyTipById,
  updateAstrologerDailyTip,
  deleteAstrologerDailyTip,
  softDeleteAstrologerDailyTip
} = require('../../../controllers/Astrologer_DailyTips.Controller');
const {
  validateCreateAstrologerDailyTips,
  validateUpdateAstrologerDailyTips,
  handleValidationErrors
} = require('../../../middleware/astrologerDailyTipsValidation');

// Create astrologer daily tips (with auth and validation) 2025-08-13
router.post('/create', auth, validateCreateAstrologerDailyTips, handleValidationErrors, createAstrologerDailyTip);

// Get all astrologer daily tips (with auth) 2025-08-13
router.get('/all', auth, getAllAstrologerDailyTips);

// Get astrologer daily tips by ID (with auth) 2025-08-13
router.get('/:id', auth, getAstrologerDailyTipById);

// Update astrologer daily tips (with auth and validation) 2025-08-13
router.put('/update', auth, validateUpdateAstrologerDailyTips, handleValidationErrors, updateAstrologerDailyTip);

// Delete astrologer daily tips (with auth) 2025-08-13
router.delete('/:id', auth, deleteAstrologerDailyTip);

// Soft delete astrologer daily tips (with auth) 2025-08-13
router.patch('/deactivate/:id', auth, softDeleteAstrologerDailyTip);

module.exports = router;
