const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { createLiveCompaingsValidation, updateLiveCompaingsValidation } = require('../../../middleware/storeLiveCompaingsValidation');
const {
  createLiveCompaings,
  updateLiveCompaings,
  getLiveCompaingsById,
  getAllLiveCompaings
} = require('../../../controllers/Store_Live_Compaings.Controller');

// Create new live compaings (with auth and validation)
router.post('/create', auth, createLiveCompaingsValidation, createLiveCompaings);

// Update live compaings (with auth and validation)
router.put('/update', auth, updateLiveCompaingsValidation, updateLiveCompaings);

// Get live compaings by ID (with auth)
router.get('/get/:id', auth, getLiveCompaingsById);

// Get all live compaings (with auth)
router.get('/get-all', auth, getAllLiveCompaings);

module.exports = router;
