import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useGame } from '../hooks/useGame';
import { toast } from 'react-toastify';
import axios from 'axios';
import ChessBoard from '../components/Game/ChessBoard';
import GameInfo from '../components/Game/GameInfo';
import GameControls from '../components/Game/GameControls';
import MoveHistory from '../components/Game/MoveHistory';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import './GamePage.css';

const GamePage = () => {
  const { gameId } = useParams();
  const { isAuthenticated, player } = useAuth();
  const { chess, setCurrentGame, joinGameRoom, socket } = useGame();
  const navigate = useNavigate();

  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [whiteTime, setWhiteTime] = useState(600);
  const [blackTime, setBlackTime] = useState(600);
  const [playerColor, setPlayerColor] = useState('white');

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const loadGame = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/games/${gameId}`);
      const gameData = response.data.game;
      
      setGame(gameData);
      setCurrentGame(gameData);

      // Determine player color
      if (gameData.whitePlayer._id === player._id) {
        setPlayerColor('white');
      } else if (gameData.blackPlayer._id === player._id) {
        setPlayerColor('black');
      }

      // Set initial times
      setWhiteTime(gameData.timeControl?.initial || 600);
      setBlackTime(gameData.timeControl?.initial || 600);

      setLoading(false);
    } catch (error) {
      console.error('Load game error:', error);
      toast.error('Failed to load game');
      navigate('/lobby');
    }
  }, [API_URL, gameId, player, setCurrentGame, navigate]);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
      return;
    }

    loadGame();
  }, [isAuthenticated, loadGame, navigate]);

  const handleGameUpdate = useCallback((data) => {
    setGame(data.game);
  }, []);

  const handleGameEnd = useCallback((data) => {
    toast.success(`Game Over! ${data.result === 'white' ? 'White' : data.result === 'black' ? 'Black' : 'Draw'}`);
    setTimeout(() => navigate('/lobby'), 3000);
  }, [navigate]);

  const handleDrawOffer = useCallback(() => {
    toast.info('Your opponent offered a draw!');
  }, []);

  useEffect(() => {
    if (game && socket) {
      joinGameRoom(game.gameId);

      socket.on('gameUpdated', handleGameUpdate);
      socket.on('gameEnded', handleGameEnd);
      socket.on('drawOffered', handleDrawOffer);

      return () => {
        socket.off('gameUpdated');
        socket.off('gameEnded');
        socket.off('drawOffered');
      };
    }
  }, [game, socket, joinGameRoom, handleGameUpdate, handleGameEnd, handleDrawOffer]);

  // Timer effect
  useEffect(() => {
    if (!game || game.status !== 'active') return;

    const timer = setInterval(() => {
      if (chess.turn() === 'w') {
        setWhiteTime((prev) => Math.max(0, prev - 1));
      } else {
        setBlackTime((prev) => Math.max(0, prev - 1));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [game, chess]);

  const handleResign = async () => {
    try {
      await axios.post(`${API_URL}/games/${gameId}/end`, {
        result: playerColor === 'white' ? 'black' : 'white',
        resultReason: 'resignation'
      });
      toast.info('You resigned. Game over!');
      navigate('/lobby');
    } catch (error) {
      console.error('Resign error:', error);
      toast.error('Failed to resign');
    }
  };

  const handleOfferDraw = () => {
    if (socket) {
      socket.emit('offerDraw', { gameId });
      toast.success('Draw offer sent!');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading game..." />;
  }

  if (!game) {
    return (
      <div className="game-error">
        <h2>Game not found</h2>
        <button className="btn btn-primary" onClick={() => navigate('/lobby')}>
          Back to Lobby
        </button>
      </div>
    );
  }

  return (
    <div className="game-page">
      <div className="game-container">
        <div className="game-sidebar left">
          <GameInfo
            whitePlayer={game.whitePlayer}
            blackPlayer={game.blackPlayer}
            whiteTime={whiteTime}
            blackTime={blackTime}
            currentTurn={chess.turn() === 'w' ? 'white' : 'black'}
            gameType={game.gameType}
          />
          <GameControls
            onResign={handleResign}
            onOfferDraw={handleOfferDraw}
            gameId={gameId}
          />
        </div>

        <div className="game-main">
          <ChessBoard playerColor={playerColor} gameId={gameId} />
        </div>

        <div className="game-sidebar right">
          <MoveHistory moves={game.moveHistory || []} />
        </div>
      </div>
    </div>
  );
};

export default GamePage;