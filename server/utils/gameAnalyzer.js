const { Chess } = require('chess.js');

class GameAnalyzer {
  analyzeGame(moveHistory) {
    const chess = new Chess();
    const analysis = {
      totalMoves: moveHistory.length,
      captures: 0,
      checks: 0,
      castles: 0,
      promotions: 0
    };

    moveHistory.forEach(move => {
      if (move.captured) analysis.captures++;
      if (move.notation.includes('+')) analysis.checks++;
      if (move.notation.includes('O-O')) analysis.castles++;
      if (move.promotion) analysis.promotions++;
    });

    return analysis;
  }

  getGameStatus(fen) {
    const chess = new Chess(fen);
    
    if (chess.isCheckmate()) return 'checkmate';
    if (chess.isStalemate()) return 'stalemate';
    if (chess.isDraw()) return 'draw';
    if (chess.isCheck()) return 'check';
    
    return 'ongoing';
  }
}

module.exports = new GameAnalyzer();