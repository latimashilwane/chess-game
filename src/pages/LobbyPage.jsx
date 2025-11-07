import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Plus, Search, Users, Zap, Clock, Crown } from 'lucide-react';
import Modal from '../components/Common/Modal';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import './LobbyPage.css';

const LobbyPage = () => {
  const { isAuthenticated, player } = useAuth();
  const navigate = useNavigate();

  const [activeGames, setActiveGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);

  const [gameSettings, setGameSettings] = useState({
    gameType: 'rapid',
    timeControl: { initial: 600, increment: 0 },
    isAIGame: false,
    aiDifficulty: 'medium'
  });

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
      return;
    }

    loadActiveGames();
    const interval = setInterval(loadActiveGames, 5000);
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  const loadActiveGames = async () => {
    try {
      const response = await axios.get(`${API_URL}/games/active`);
      setActiveGames(response.data.games);
      setLoading(false);
    } catch (error) {
      console.error('Load games error:', error);
      setLoading(false);
    }
  };

  const handleCreateGame = async () => {
    setCreateLoading(true);
    try {
      const response = await axios.post(`${API_URL}/games/create`, gameSettings);
      toast.success('Game created successfully!');
      navigate(`/game/${response.data.game.gameId}`);
    } catch (error) {
      console.error('Create game error:', error);
      toast.error('Failed to create game');
      setCreateLoading(false);
    }
  };

  const handleJoinGame = async (gameId) => {
    try {
      await axios.post(`${API_URL}/games/${gameId}/join`);
      toast.success('Joined game!');
      navigate(`/game/${gameId}`);
    } catch (error) {
      console.error('Join game error:', error);
      toast.error(error.response?.data?.message || 'Failed to join game');
    }
  };

  const handleQuickMatch = () => {
    // Find an available game or create one
    const availableGame = activeGames.find(g => g.status === 'waiting' && g.whitePlayer._id !== player._id);
    
    if (availableGame) {
      handleJoinGame(availableGame.gameId);
    } else {
      handleCreateGame();
    }
  };

  const timeControlOptions = [
    { label: 'Blitz (3 min)', value: 'blitz', time: { initial: 180, increment: 0 } },
    { label: 'Rapid (10 min)', value: 'rapid', time: { initial: 600, increment: 0 } },
    { label: 'Classical (30 min)', value: 'classical', time: { initial: 1800, increment: 0 } }
  ];

  if (loading) {
    return <LoadingSpinner message="Loading lobby..." />;
  }

  return (
    <div className="lobby-page">
      <div className="lobby-container">
        <div className="lobby-header">
          <div className="lobby-title">
            <Users size={32} />
            <h1>Game Lobby</h1>
          </div>
          <div className="lobby-stats">
            <div className="stat-badge">
              <Zap size={20} />
              <span>{activeGames.length} Active Games</span>
            </div>
            <div className="stat-badge">
              <Crown size={20} />
              <span>ELO: {player?.eloRating || 1200}</span>
            </div>
          </div>
        </div>

        <div className="quick-actions">
          <button className="btn btn-primary btn-large" onClick={handleQuickMatch}>
            <Zap size={24} />
            Quick Match
          </button>
          <button className="btn btn-success btn-large" onClick={() => setShowCreateModal(true)}>
            <Plus size={24} />
            Create Game
          </button>
        </div>

        <div className="lobby-content">
          <div className="section-header">
            <Search size={24} />
            <h2>Available Games</h2>
          </div>

          {activeGames.length === 0 ? (
            <div className="no-games">
              <Users size={64} />
              <h3>No active games</h3>
              <p>Be the first to create a game!</p>
            </div>
          ) : (
            <div className="games-grid">
              {activeGames.map((game) => (
                <div key={game._id} className="game-card">
                  <div className="game-card-header">
                    <span className={`game-type-badge ${game.gameType}`}>
                      <Clock size={16} />
                      {game.gameType}
                    </span>
                    <span className={`game-status ${game.status}`}>
                      {game.status}
                    </span>
                  </div>

                  <div className="game-card-body">
                    <div className="game-player">
                      <div className="player-avatar-small white">
                        <Users size={20} />
                      </div>
                      <div className="player-info-small">
                        <span className="player-name-small">
                          {game.whitePlayer?.userId?.username || 'Waiting...'}
                        </span>
                        <span className="player-rating-small">
                          ELO: {game.whitePlayer?.eloRating || '?'}
                        </span>
                      </div>
                    </div>

                    <div className="vs-divider">VS</div>

                    <div className="game-player">
                      <div className="player-avatar-small black">
                        <Users size={20} />
                      </div>
                      <div className="player-info-small">
                        <span className="player-name-small">
                          {game.blackPlayer?.userId?.username || 'Waiting...'}
                        </span>
                        <span className="player-rating-small">
                          ELO: {game.blackPlayer?.eloRating || '?'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="game-card-footer">
                    {game.status === 'waiting' && game.whitePlayer._id !== player?._id ? (
                      <button
                        className="btn btn-primary btn-block"
                        onClick={() => handleJoinGame(game.gameId)}
                      >
                        Join Game
                      </button>
                    ) : game.whitePlayer._id === player?._id || game.blackPlayer?._id === player?._id ? (
                      <button
                        className="btn btn-success btn-block"
                        onClick={() => navigate(`/game/${game.gameId}`)}
                      >
                        Continue Game
                      </button>
                    ) : (
                      <button className="btn btn-outline btn-block" disabled>
                        Game Full
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Game Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Game"
        size="medium"
      >
        <div className="create-game-form">
          <div className="form-group">
            <label className="form-label">Game Type</label>
            <div className="game-type-options">
              {timeControlOptions.map((option) => (
                <button
                  key={option.value}
                  className={`game-type-btn ${gameSettings.gameType === option.value ? 'active' : ''}`}
                  onClick={() =>
                    setGameSettings({
                      ...gameSettings,
                      gameType: option.value,
                      timeControl: option.time
                    })
                  }
                >
                  <Clock size={20} />
                  <span>{option.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={gameSettings.isAIGame}
                onChange={(e) =>
                  setGameSettings({ ...gameSettings, isAIGame: e.target.checked })
                }
              />
              <span>Play against AI</span>
            </label>
          </div>

          {gameSettings.isAIGame && (
            <div className="form-group">
              <label className="form-label">AI Difficulty</label>
              <select
                className="form-input"
                value={gameSettings.aiDifficulty}
                onChange={(e) =>
                  setGameSettings({ ...gameSettings, aiDifficulty: e.target.value })
                }
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
          )}

          <button
            className="btn btn-primary btn-block"
            onClick={handleCreateGame}
            disabled={createLoading}
          >
            {createLoading ? 'Creating...' : 'Create Game'}
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default LobbyPage;