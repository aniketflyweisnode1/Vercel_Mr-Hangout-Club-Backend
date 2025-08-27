const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { createAppServicesValidation, updateAppServicesValidation } = require('../../../middleware/appServicesValidation');
const {
  createAppService,
  updateAppService,
  getAppServiceById,
  getAllAppServices
} = require('../../../controllers/App_Services.Controller');

// Create new app service (with auth and validation)
router.post('/create', auth, createAppServicesValidation, createAppService);

// Update app service (with auth and validation)
router.put('/update', auth, updateAppServicesValidation, updateAppService);

// Get app service by ID (with auth)
router.get('/get/:id', auth, getAppServiceById);

// Get all app services (with auth)
router.get('/get-all', auth, getAllAppServices);

module.exports = router;
