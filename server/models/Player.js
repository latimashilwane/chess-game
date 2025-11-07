const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  eloRating: {
    type: Number,
    default: 1200
  },
  gamesPlayed: {
    type: Number,
    default: 0
  },
  gamesWon: {
    type: Number,
    default: 0
  },
  gamesLost: {
    type: Number,
    default: 0
  },
  gamesDraw: {
    type: Number,
    default: 0
  },
  winStreak: {
    type: Number,
    default: 0
  },
  bestWinStreak: {
    type: Number,
    default: 0
  },
  ratings: {
    blitz: { type: Number, default: 1200 },
    rapid: { type: Number, default: 1200 },
    classical: { type: Number, default: 1200 }
  },
  achievements: [{
    name: String,
    earnedAt: Date,
    description: String
  }],
  preferences: {
    preferredColor: {
      type: String,
      enum: ['white', 'black', 'random'],
      default: 'random'
    },
    soundEnabled: {
      type: Boolean,
      default: true
    }
  }
}, { timestamps: true });

// Calculate win rate
playerSchema.virtual('winRate').get(function() {
  if (this.gamesPlayed === 0) return 0;
  return ((this.gamesWon / this.gamesPlayed) * 100).toFixed(2);
});

module.exports = mongoose.model('Player', playerSchema);