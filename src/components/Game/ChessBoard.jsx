import React, { useState, useEffect, useCallback } from 'react';
import { Chessboard } from 'react-chessboard';
import { useGame } from '../../hooks/useGame';
import { toast } from 'react-toastify';
import './ChessBoard.css';

const ChessBoard = ({ playerColor = 'white', gameId }) => {
  const { chess, makeMove, getPossibleMoves, socket } = useGame();
  const [moveFrom, setMoveFrom] = useState('');
  const [moveTo, setMoveTo] = useState(null);
  const [showPromotionDialog, setShowPromotionDialog] = useState(false);
  const [optionSquares, setOptionSquares] = useState({});
  const [rightClickedSquares, setRightClickedSquares] = useState({});

  const handleOpponentMove = useCallback((move) => {
    try {
      chess.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion || 'q'
      });
      toast.info('Opponent moved!');
    } catch (error) {
      console.error('Error applying opponent move:', error);
    }
  }, [chess]);

  useEffect(() => {
    if (socket) {
      socket.on('moveMade', (data) => {
        if (data.gameId === gameId) {
          handleOpponentMove(data.move);
        }
      });

      return () => {
        socket.off('moveMade');
      };
    }
  }, [socket, gameId, handleOpponentMove]);

  const getMoveOptions = (square) => {
    const moves = getPossibleMoves(square);
    if (moves.length === 0) {
      setOptionSquares({});
      return false;
    }

    const newSquares = {};
    moves.forEach((move) => {
      newSquares[move] = {
        background:
          chess.get(move) && chess.get(move).color !== chess.get(square).color
            ? 'radial-gradient(circle, rgba(0,0,0,.1) 85%, transparent 85%)'
            : 'radial-gradient(circle, rgba(0,0,0,.1) 25%, transparent 25%)',
        borderRadius: '50%',
      };
    });
    newSquares[square] = {
      background: 'rgba(255, 255, 0, 0.4)',
    };
    setOptionSquares(newSquares);
    return true;
  };

  const onSquareClick = (square) => {
    // If it's not the player's turn, don't allow moves
    const currentTurn = chess.turn();
    if (
      (playerColor === 'white' && currentTurn !== 'w') ||
      (playerColor === 'black' && currentTurn !== 'b')
    ) {
      toast.warning("It's not your turn!");
      return;
    }

    // If no piece is selected
    if (!moveFrom) {
      const piece = chess.get(square);
      if (piece && piece.color === currentTurn) {
        setMoveFrom(square);
        getMoveOptions(square);
      }
      return;
    }

    // If clicking on the same square, deselect
    if (square === moveFrom) {
      setMoveFrom('');
      setOptionSquares({});
      return;
    }

    // Try to make the move
    const moves = getPossibleMoves(moveFrom);
    if (moves.includes(square)) {
      const piece = chess.get(moveFrom);
      
      // Check if it's a pawn promotion
      if (
        piece.type === 'p' &&
        ((piece.color === 'w' && square[1] === '8') ||
          (piece.color === 'b' && square[1] === '1'))
      ) {
        setMoveTo(square);
        setShowPromotionDialog(true);
        return;
      }

      // Make the move
      const success = makeMove(moveFrom, square);
      if (success) {
        toast.success('Move made!');
      } else {
        toast.error('Invalid move!');
      }
    }

    setMoveFrom('');
    setOptionSquares({});
  };

  const onPromotionPieceSelect = (piece) => {
    const success = makeMove(moveFrom, moveTo, piece);
    if (success) {
      toast.success('Promotion successful!');
    }
    setShowPromotionDialog(false);
    setMoveFrom('');
    setMoveTo(null);
    setOptionSquares({});
  };

  const onSquareRightClick = (square) => {
    const color = 'rgba(233, 69, 96, 0.5)';
    setRightClickedSquares({
      ...rightClickedSquares,
      [square]:
        rightClickedSquares[square] &&
        rightClickedSquares[square].backgroundColor === color
          ? undefined
          : { backgroundColor: color },
    });
  };

  return (
    <div className="chessboard-container">
      <Chessboard
        position={chess.fen()}
        onSquareClick={onSquareClick}
        onSquareRightClick={onSquareRightClick}
        boardOrientation={playerColor}
        customSquareStyles={{
          ...optionSquares,
          ...rightClickedSquares,
        }}
        boardWidth={560}
        customDarkSquareStyle={{ backgroundColor: '#b58863' }}
        customLightSquareStyle={{ backgroundColor: '#f0d9b5' }}
        animationDuration={200}
      />

      {showPromotionDialog && (
        <div className="promotion-dialog">
          <div className="promotion-content">
            <h3>Choose Promotion Piece</h3>
            <div className="promotion-pieces">
              <button
                className="promotion-piece"
                onClick={() => onPromotionPieceSelect('q')}
              >
                ♛
              </button>
              <button
                className="promotion-piece"
                onClick={() => onPromotionPieceSelect('r')}
              >
                ♜
              </button>
              <button
                className="promotion-piece"
                onClick={() => onPromotionPieceSelect('b')}
              >
                ♝
              </button>
              <button
                className="promotion-piece"
                onClick={() => onPromotionPieceSelect('n')}
              >
                ♞
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChessBoard;