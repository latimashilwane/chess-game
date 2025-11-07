// ELO Rating Calculator
class EloCalculator {
  constructor(kFactor = 32) {
    this.kFactor = kFactor;
  }

  // Calculate expected score
  getExpectedScore(playerRating, opponentRating) {
    return 1 / (1 + Math.pow(10, (opponentRating - playerRating) / 400));
  }

  // Calculate new rating
  calculateNewRating(currentRating, opponentRating, actualScore) {
    const expectedScore = this.getExpectedScore(currentRating, opponentRating);
    const newRating = currentRating + this.kFactor * (actualScore - expectedScore);
    return Math.round(newRating);
  }

  // Calculate rating change for both players
  calculateRatingChange(player1Rating, player2Rating, result) {
    // result: 1 = player1 wins, 0.5 = draw, 0 = player2 wins
    const player1NewRating = this.calculateNewRating(player1Rating, player2Rating, result);
    const player2NewRating = this.calculateNewRating(player2Rating, player1Rating, 1 - result);

    return {
      player1: {
        oldRating: player1Rating,
        newRating: player1NewRating,
        change: player1NewRating - player1Rating
      },
      player2: {
        oldRating: player2Rating,
        newRating: player2NewRating,
        change: player2NewRating - player2Rating
      }
    };
  }
}

module.exports = new EloCalculator();