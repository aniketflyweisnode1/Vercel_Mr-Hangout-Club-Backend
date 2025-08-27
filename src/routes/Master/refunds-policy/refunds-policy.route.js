const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const {
  validateCreateRefundsPolicy,
  validateUpdateRefundsPolicy,
  validateId
} = require('../../../middleware/refundsPolicyValidation');
const {
  createRefundsPolicy,
  getAllRefundsPolicies,
  getRefundsPolicyById,
  updateRefundsPolicy
} = require('../../../controllers/Refunds_policy.Controller');

// Create refunds policy (with auth)
router.post('/create', auth, validateCreateRefundsPolicy, createRefundsPolicy);

// Get all refunds policies (with auth)
router.get('/all',  getAllRefundsPolicies);

// Get refunds policy by ID (with auth)
router.get('/:id', auth, validateId, getRefundsPolicyById);

// Update refunds policy (with auth)
router.put('/update', auth, validateUpdateRefundsPolicy, updateRefundsPolicy);

module.exports = router;
