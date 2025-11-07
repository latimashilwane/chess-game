const express = require('express');
const router = express.Router();
const {
  createGame,
  joinGame,
  makeMove,
  endGame,
  getActiveGames,
  getGameById
} = require('../controllers/gameController');
const { protect } = require('../middleware/authMiddleware');

router.post('/create', protect, createGame);
router.post('/:gameId/join', protect, joinGame);
router.post('/:gameId/move', protect, makeMove);
router.post('/:gameId/end', protect, endGame);
router.get('/active', getActiveGames);
router.get('/:gameId', getGameById);

module.exports = router;