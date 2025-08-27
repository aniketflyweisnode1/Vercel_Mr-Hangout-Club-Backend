const express = require('express');
const router = express.Router();
const { auth } = require('../../../middleware/authMiddleware');
const { 
  getLeaderBoard
} = require('../../../controllers/LeaderBoard.Controller');

// Get complete LeaderBoard (requires authentication)
router.get('/', auth, getLeaderBoard);

module.exports = router;
