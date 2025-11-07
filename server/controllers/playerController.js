const Player = require('../models/Player');
//const User = require('../models/User');
const Game = require('../models/Game');

// @desc    Get player profile
// @route   GET /api/players/:playerId
exports.getPlayerProfile = async (req, res) => {
  try {
    const { playerId } = req.params;

    const player = await Player.findById(playerId).populate('userId', 'username email firstName lastName');

    if (!player) {
      return res.status(404).json({ message: 'Player not found' });
    }

    res.json({
      success: true,
      player
    });
  } catch (error) {
    console.error('Get player error:', error);
    res.status(500).json({ message: 'Error fetching player' });
  }
};

// @desc    Get player statistics
// @route   GET /api/players/:playerId/stats
exports.getPlayerStats = async (req, res) => {
  try {
    const { playerId } = req.params;

    const player = await Player.findById(playerId);

    if (!player) {
      return res.status(404).json({ message: 'Player not found' });
    }

    const stats = {
      eloRating: player.eloRating,
      gamesPlayed: player.gamesPlayed,
      gamesWon: player.gamesWon,
      gamesLost: player.gamesLost,
      gamesDraw: player.gamesDraw,
      winRate: player.winRate,
      winStreak: player.winStreak,
      bestWinStreak: player.bestWinStreak,
      ratings: player.ratings
    };

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: 'Error fetching statistics' });
  }
};

// @desc    Get player game history
// @route   GET /api/players/:playerId/history
exports.getPlayerHistory = async (req, res) => {
  try {
    const { playerId } = req.params;
    const limit = parseInt(req.query.limit) || 10;

    const games = await Game.find({
      $or: [{ whitePlayer: playerId }, { blackPlayer: playerId }],
      status: 'completed'
    })
    .populate('whitePlayer', 'userId')
    .populate('blackPlayer', 'userId')
    .sort({ endTime: -1 })
    .limit(limit);

    res.json({
      success: true,
      games
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Error fetching game history' });
  }
};

// @desc    Get leaderboard
// @route   GET /api/players/leaderboard
exports.getLeaderboard = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    const ratingType = req.query.type || 'eloRating';

    const players = await Player.find()
      .populate('userId', 'username country')
      .sort({ [ratingType]: -1 })
      .limit(limit);

    res.json({
      success: true,
      leaderboard: players
    });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ message: 'Error fetching leaderboard' });
  }
};

// @desc    Update player profile
// @route   PUT /api/players/:playerId
exports.updatePlayerProfile = async (req, res) => {
  try {
    const { playerId } = req.params;
    const updates = req.body;

    const player = await Player.findByIdAndUpdate(
      playerId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!player) {
      return res.status(404).json({ message: 'Player not found' });
    }

    res.json({
      success: true,
      player
    });
  } catch (error) {
    console.error('Update player error:', error);
    res.status(500).json({ message: 'Error updating player' });
  }
};