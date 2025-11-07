import React, { createContext, useState, useEffect, useContext } from 'react';
import { Chess } from 'chess.js';
import io from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const GameContext = createContext();

export const GameProvider = ({ children }) => {
  const { player } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [currentGame, setCurrentGame] = useState(null);
  const [chess, setChess] = useState(new Chess());
  const [gameStatus, setGameStatus] = useState('waiting');
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [possibleMoves, setPossibleMoves] = useState([]);

  const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

  // Initialize socket connection

useEffect(() => {
  if (player) {
    const newSocket = io(SOCKET_URL);
    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }
}, [player, SOCKET_URL]); // ✅ Add SOCKET_URL

  // Join game room
  const joinGameRoom = (gameId) => {
    if (socket) {
      socket.emit('joinGame', gameId);
    }
  };

  // Make a move
  const makeMove = (from, to, promotion) => {
    try {
      const move = chess.move({
        from,
        to,
        promotion: promotion || 'q'
      });

      if (move) {
        setChess(new Chess(chess.fen()));
        
        if (socket && currentGame) {
          socket.emit('makeMove', {
            gameId: currentGame.gameId,
            move: {
              from,
              to,
              piece: move.piece,
              captured: move.captured,
              promotion: move.promotion,
              notation: move.san,
              fen: chess.fen()
            }
          });
        }

        checkGameStatus();
        return true;
      }
      return false;
    } catch (error) {
      console.error('Invalid move:', error);
      return false;
    }
  };

  // Get possible moves for a square
  const getPossibleMoves = (square) => {
    const moves = chess.moves({ square, verbose: true });
    return moves.map(move => move.to);
  };

  // Check game status
  const checkGameStatus = () => {
    if (chess.isCheckmate()) {
      setGameStatus('checkmate');
    } else if (chess.isStalemate()) {
      setGameStatus('stalemate');
    } else if (chess.isDraw()) {
      setGameStatus('draw');
    } else if (chess.isCheck()) {
      setGameStatus('check');
    } else {
      setGameStatus('ongoing');
    }
  };

  // Reset game
  const resetGame = () => {
    setChess(new Chess());
    setCurrentGame(null);
    setGameStatus('waiting');
    setSelectedSquare(null);
    setPossibleMoves([]);
  };

  const value = {
    socket,
    currentGame,
    setCurrentGame,
    chess,
    setChess,
    gameStatus,
    selectedSquare,
    setSelectedSquare,
    possibleMoves,
    setPossibleMoves,
    joinGameRoom,
    makeMove,
    getPossibleMoves,
    resetGame
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
};