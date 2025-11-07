const { Chess } = require('chess.js');

class ChessValidator {
  constructor() {
    this.chess = new Chess();
  }

  // Validate move
  isValidMove(fen, from, to, promotion = null) {
    try {
      this.chess.load(fen);
      const move = this.chess.move({
        from,
        to,
        promotion
      });
      return move !== null;
    } catch (error) {
      return false;
    }
  }

  // Check if game is over
  isGameOver(fen) {
    this.chess.load(fen);
    return this.chess.isGameOver();
  }

  // Check for checkmate
  isCheckmate(fen) {
    this.chess.load(fen);
    return this.chess.isCheckmate();
  }

  // Check for stalemate
  isStalemate(fen) {
    this.chess.load(fen);
    return this.chess.isStalemate();
  }

  // Check for draw
  isDraw(fen) {
    this.chess.load(fen);
    return this.chess.isDraw();
  }

  // Get all legal moves
  getLegalMoves(fen) {
    this.chess.load(fen);
    return this.chess.moves({ verbose: true });
  }

  // Get FEN after move
  getFenAfterMove(fen, from, to, promotion = null) {
    try {
      this.chess.load(fen);
      this.chess.move({ from, to, promotion });
      return this.chess.fen();
    } catch (error) {
      return null;
    }
  }
}

module.exports = new ChessValidator();