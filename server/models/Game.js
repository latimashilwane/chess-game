const mongoose = require('mongoose');

const gameSchema = new mongoose.Schema({
  gameId: {
    type: String,
    required: true,
    unique: true
  },
  whitePlayer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Player',
    required: true
  },
  blackPlayer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Player',
    required: true
  },
  gameType: {
    type: String,
    enum: ['blitz', 'rapid', 'classical', 'ai'],
    default: 'rapid'
  },
  status: {
    type: String,
    enum: ['waiting', 'active', 'completed', 'abandoned'],
    default: 'waiting'
  },
  result: {
    type: String,
    enum: ['white', 'black', 'draw', null],
    default: null
  },
  resultReason: {
    type: String,
    enum: ['checkmate', 'resignation', 'timeout', 'draw_agreement', 'stalemate', 'insufficient_material', null],
    default: null
  },
  startTime: {
    type: Date,
    default: Date.now
  },
  endTime: {
    type: Date
  },
  timeControl: {
    initial: { type: Number, default: 600 }, // 10 minutes in seconds
    increment: { type: Number, default: 0 }
  },
  currentTurn: {
    type: String,
    enum: ['white', 'black'],
    default: 'white'
  },
  boardState: {
    type: String,
    default: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1' // Starting FEN
  },
  moveHistory: [{
    moveNumber: Number,
    from: String,
    to: String,
    piece: String,
    captured: String,
    promotion: String,
    notation: String,
    fen: String,
    timestamp: { type: Date, default: Date.now }
  }],
  aiDifficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard', null],
    default: null
  },
  isAIGame: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

module.exports = mongoose.model('Game', gameSchema);