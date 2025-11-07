import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import axios from 'axios';
import { 
  User, Trophy, Target, TrendingUp, Calendar, 
  Award, Gamepad2, Clock, Edit 
} from 'lucide-react';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import Modal from '../components/Common/Modal';
import { toast } from 'react-toastify';
import './ProfilePage.css';

const ProfilePage = () => {
  const { playerId } = useParams();
  const { player: currentPlayer, user: currentUser } = useAuth();
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState(null);
  const [gameHistory, setGameHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  const isOwnProfile = currentPlayer?._id === playerId;

  useEffect(() => {
    loadProfileData();
    loadGameHistory();
  }, [playerId]);

  const loadProfileData = async () => {
    try {
      const response = await axios.get(`${API_URL}/players/${playerId}`);
      setProfileData(response.data.player);
      setLoading(false);
    } catch (error) {
      console.error('Load profile error:', error);
      toast.error('Failed to load profile');
      navigate('/lobby');
    }
  };

  const loadGameHistory = async () => {
    try {
      const response = await axios.get(`${API_URL}/players/${playerId}/history?limit=10`);
      setGameHistory(response.data.games);
    } catch (error) {
      console.error('Load history error:', error);
    }
  };

  const getResultIcon = (game) => {
    const isWhite = game.whitePlayer._id === playerId;
    const result = game.result;

    if (result === 'draw') return '⚔️';
    if ((isWhite && result === 'white') || (!isWhite && result === 'black')) return '✅';
    return '❌';
  };

  const getResultText = (game) => {
    const isWhite = game.whitePlayer._id === playerId;
    const result = game.result;

    if (result === 'draw') return 'Draw';
    if ((isWhite && result === 'white') || (!isWhite && result === 'black')) return 'Won';
    return 'Lost';
  };

  if (loading) {
    return <LoadingSpinner message="Loading profile..." />;
  }

  if (!profileData) {
    return (
      <div className="profile-error">
        <h2>Profile not found</h2>
        <button className="btn btn-primary" onClick={() => navigate('/lobby')}>
          Back to Lobby
        </button>
      </div>
    );
  }

  const { userId, eloRating, gamesPlayed, gamesWon, gamesLost, gamesDraw, ratings, achievements } = profileData;

  const winRate = gamesPlayed > 0 ? ((gamesWon / gamesPlayed) * 100).toFixed(1) : 0;

  return (
    <div className="profile-page">
      <div className="profile-container">
        {/* Profile Header */}
        <div className="profile-header">
          <div className="profile-avatar-large">
            <User size={64} />
          </div>
          <div className="profile-info">
            <h1 className="profile-username">{userId?.username}</h1>
            <p className="profile-name">
              {userId?.firstName} {userId?.lastName}
            </p>
            <div className="profile-meta">
              <span className="meta-item">
                <Calendar size={16} />
                Joined {new Date(userId?.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
          {isOwnProfile && (
            <button 
              className="btn btn-outline"
              onClick={() => setShowEditModal(true)}
            >
              <Edit size={20} />
              Edit Profile
            </button>
          )}
        </div>

        {/* Stats Grid */}
        <div className="stats-grid">
          <div className="stat-card primary">
            <div className="stat-icon">
              <Trophy size={32} />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{eloRating}</h3>
              <p className="stat-label">Overall ELO</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <Gamepad2 size={32} />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{gamesPlayed}</h3>
              <p className="stat-label">Games Played</p>
            </div>
          </div>

          <div className="stat-card success">
            <div className="stat-icon">
              <Target size={32} />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{winRate}%</h3>
              <p className="stat-label">Win Rate</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">
              <TrendingUp size={32} />
            </div>
            <div className="stat-content">
              <h3 className="stat-value">{gamesWon}</h3>
              <p className="stat-label">Games Won</p>
            </div>
          </div>
        </div>

        {/* Detailed Stats */}
        <div className="profile-content">
          <div className="content-section">
            <h2 className="section-title">
              <Trophy size={24} />
              Performance by Time Control
            </h2>
            <div className="rating-cards">
              <div className="rating-card">
                <div className="rating-header">
                  <Clock size={20} />
                  <h3>Blitz</h3>
                </div>
                <div className="rating-value">{ratings?.blitz || 1200}</div>
              </div>

              <div className="rating-card">
                <div className="rating-header">
                  <Clock size={20} />
                  <h3>Rapid</h3>
                </div>
                <div className="rating-value">{ratings?.rapid || 1200}</div>
              </div>

              <div className="rating-card">
                <div className="rating-header">
                  <Clock size={20} />
                  <h3>Classical</h3>
                </div>
                <div className="rating-value">{ratings?.classical || 1200}</div>
              </div>
            </div>
          </div>

          <div className="content-section">
            <h2 className="section-title">
              <Award size={24} />
              Achievements
            </h2>
            {achievements && achievements.length > 0 ? (
              <div className="achievements-grid">
                {achievements.map((achievement, index) => (
                  <div key={index} className="achievement-card">
                    <div className="achievement-icon">🏆</div>
                    <div className="achievement-info">
                      <h4>{achievement.name}</h4>
                      <p>{achievement.description}</p>
                      <span className="achievement-date">
                        {new Date(achievement.earnedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-achievements">
                <Award size={48} />
                <p>No achievements yet. Keep playing to earn them!</p>
              </div>
            )}
          </div>

          <div className="content-section">
            <h2 className="section-title">
              <Gamepad2 size={24} />
              Recent Games
            </h2>
            {gameHistory.length > 0 ? (
              <div className="game-history">
                {gameHistory.map((game) => {
                  const isWhite = game.whitePlayer._id === playerId;
                  const opponent = isWhite ? game.blackPlayer : game.whitePlayer;
                  
                  return (
                    <div key={game._id} className="history-card">
                      <div className="history-result">
                        <span className="result-icon">{getResultIcon(game)}</span>
                        <span className={`result-text ${getResultText(game).toLowerCase()}`}>
                          {getResultText(game)}
                        </span>
                      </div>

                      <div className="history-details">
                        <div className="history-opponent">
                          <span className="opponent-label">vs</span>
                          <span className="opponent-name">
                            {opponent?.userId?.username || 'Unknown'}
                          </span>
                          <span className="opponent-rating">
                            ({opponent?.eloRating || '?'})
                          </span>
                        </div>
                        <div className="history-meta">
                          <span className="game-type-tag">{game.gameType}</span>
                          <span className="game-date">
                            {new Date(game.endTime).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <button
                        className="btn btn-outline btn-small"
                        onClick={() => navigate(`/game/${game.gameId}`)}
                      >
                        View
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="no-games-history">
                <Gamepad2 size={48} />
                <p>No game history yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="Edit Profile"
        size="medium"
      >
        <div className="edit-profile-form">
          <div className="form-group">
            <label className="form-label">Username</label>
            <input 
              type="text" 
              className="form-input" 
              defaultValue={userId?.username}
              disabled
            />
            <small style={{ color: 'rgba(255,255,255,0.5)' }}>Username cannot be changed</small>
          </div>

          <div className="form-group">
            <label className="form-label">First Name</label>
            <input 
              type="text" 
              className="form-input" 
              defaultValue={userId?.firstName}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Last Name</label>
            <input 
              type="text" 
              className="form-input" 
              defaultValue={userId?.lastName}
            />
          </div>

          <button className="btn btn-primary btn-block">
            Save Changes
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default ProfilePage;