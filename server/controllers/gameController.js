const Game = require('../models/Game');
const Player = require('../models/Player');
const { v4: uuidv4 } = require('uuid');

// @desc    Create new game
// @route   POST /api/games/create
exports.createGame = async (req, res) => {
  try {
    const { gameType, timeControl, isAIGame, aiDifficulty } = req.body;
    const playerId = req.user.playerId;

    const game = await Game.create({
      gameId: uuidv4(),
      whitePlayer: playerId,
      blackPlayer: isAIGame ? null : playerId, // Temporary until opponent joins
      gameType: gameType || 'rapid',
      timeControl: timeControl || { initial: 600, increment: 0 },
      isAIGame: isAIGame || false,
      aiDifficulty: isAIGame ? aiDifficulty : null,
      status: isAIGame ? 'active' : 'waiting'
    });

    res.status(201).json({
      success: true,
      game
    });
  } catch (error) {
    console.error('Create game error:', error);
    res.status(500).json({ message: 'Error creating game' });
  }
};

// @desc    Join existing game
// @route   POST /api/games/:gameId/join
exports.joinGame = async (req, res) => {
  try {
    const { gameId } = req.params;
    const playerId = req.user.playerId;

    const game = await Game.findOne({ gameId });

    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    if (game.status !== 'waiting') {
      return res.status(400).json({ message: 'Game is not available' });
    }

    // Assign player to black side
    game.blackPlayer = playerId;
    game.status = 'active';
    game.startTime = Date.now();

    await game.save();

    res.json({
      success: true,
      game
    });
  } catch (error) {
    console.error('Join game error:', error);
    res.status(500).json({ message: 'Error joining game' });
  }
};

// @desc    Make a move
// @route   POST /api/games/:gameId/move
exports.makeMove = async (req, res) => {
  try {
    const { gameId } = req.params;
    const { from, to, piece, captured, promotion, notation, fen } = req.body;

    const game = await Game.findOne({ gameId });

    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    if (game.status !== 'active') {
      return res.status(400).json({ message: 'Game is not active' });
    }

    // Add move to history
    game.moveHistory.push({
      moveNumber: game.moveHistory.length + 1,
      from,
      to,
      piece,
      captured,
      promotion,
      notation,
      fen,
      timestamp: Date.now()
    });

    // Update board state
    game.boardState = fen;

    // Switch turn
    game.currentTurn = game.currentTurn === 'white' ? 'black' : 'white';

    await game.save();

    res.json({
      success: true,
      game
    });
  } catch (error) {
    console.error('Make move error:', error);
    res.status(500).json({ message: 'Error making move' });
  }
};

// @desc    End game
// @route   POST /api/games/:gameId/end
exports.endGame = async (req, res) => {
  try {
    const { gameId } = req.params;
    const { result, resultReason } = req.body;

    const game = await Game.findOne({ gameId });

    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    game.status = 'completed';
    game.result = result;
    game.resultReason = resultReason;
    game.endTime = Date.now();

    await game.save();

    // Update player statistics
    await updatePlayerStats(game);

    res.json({
      success: true,
      game
    });
  } catch (error) {
    console.error('End game error:', error);
    res.status(500).json({ message: 'Error ending game' });
  }
};

// @desc    Get active games
// @route   GET /api/games/active
exports.getActiveGames = async (req, res) => {
  try {
    const games = await Game.find({ 
      status: { $in: ['waiting', 'active'] } 
    })
    .populate('whitePlayer', 'userId')
    .populate('blackPlayer', 'userId')
    .sort({ createdAt: -1 })
    .limit(20);

    res.json({
      success: true,
      games
    });
  } catch (error) {
    console.error('Get active games error:', error);
    res.status(500).json({ message: 'Error fetching games' });
  }
};

// @desc    Get game by ID
// @route   GET /api/games/:gameId
exports.getGameById = async (req, res) => {
  try {
    const { gameId } = req.params;

    const game = await Game.findOne({ gameId })
      .populate('whitePlayer')
      .populate('blackPlayer');

    if (!game) {
      return res.status(404).json({ message: 'Game not found' });
    }

    res.json({
      success: true,
      game
    });
  } catch (error) {
    console.error('Get game error:', error);
    res.status(500).json({ message: 'Error fetching game' });
  }
};

// Helper function to update player stats
async function updatePlayerStats(game) {
  const whitePlayer = await Player.findById(game.whitePlayer);
  const blackPlayer = await Player.findById(game.blackPlayer);

  if (game.result === 'white') {
    whitePlayer.gamesWon += 1;
    blackPlayer.gamesLost += 1;
  } else if (game.result === 'black') {
    blackPlayer.gamesWon += 1;
    whitePlayer.gamesLost += 1;
  } else {
    whitePlayer.gamesDraw += 1;
    blackPlayer.gamesDraw += 1;
  }

  whitePlayer.gamesPlayed += 1;
  blackPlayer.gamesPlayed += 1;

  await whitePlayer.save();
  await blackPlayer.save();
}