const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { createLiveCompaingsMapUserValidation, updateLiveCompaingsMapUserValidation } = require('../../../middleware/storeLiveCompaingsMapUserValidation');
const {
  createLiveCompaingsMapUser,
  updateLiveCompaingsMapUser,
  getLiveCompaingsMapUserById,
  getAllLiveCompaingsMapUsers
} = require('../../../controllers/Store_Live_Compaings_Map_User.Controller');

// Create new live compaings map user (with auth and validation)
router.post('/create', auth, createLiveCompaingsMapUserValidation, createLiveCompaingsMapUser);

// Update live compaings map user (with auth and validation)
router.put('/update', auth, updateLiveCompaingsMapUserValidation, updateLiveCompaingsMapUser);

// Get live compaings map user by ID (with auth)
router.get('/get/:id', auth, getLiveCompaingsMapUserById);

// Get all live compaings map users (with auth)
router.get('/get-all', auth, getAllLiveCompaingsMapUsers);

module.exports = router;
