const express = require('express');
const router = express.Router();
const {
  getPlayerProfile,
  getPlayerStats,
  getPlayerHistory,
  getLeaderboard,
  updatePlayerProfile
} = require('../controllers/playerController');
const { protect } = require('../middleware/authMiddleware');

router.get('/leaderboard', getLeaderboard);
router.get('/:playerId', getPlayerProfile);
router.get('/:playerId/stats', getPlayerStats);
router.get('/:playerId/history', getPlayerHistory);
router.put('/:playerId', protect, updatePlayerProfile);

module.exports = router;