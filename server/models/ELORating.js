const mongoose = require('mongoose');

const eloRatingSchema = new mongoose.Schema({
  playerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Player',
    required: true
  },
  gameId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Game',
    required: true
  },
  ratingType: {
    type: String,
    enum: ['blitz', 'rapid', 'classical'],
    required: true
  },
  oldRating: {
    type: Number,
    required: true
  },
  newRating: {
    type: Number,
    required: true
  },
  ratingChange: {
    type: Number,
    required: true
  },
  kFactor: {
    type: Number,
    default: 32
  },
  expectedScore: {
    type: Number,
    required: true
  },
  actualScore: {
    type: Number,
    required: true
  },
  opponentRating: {
    type: Number,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('ELORating', eloRatingSchema);