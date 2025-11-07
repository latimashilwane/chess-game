import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import axios from 'axios';
import { Trophy, Medal, Award, Crown, Filter } from 'lucide-react';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import './LeaderboardPage.css';

const LeaderboardPage = () => {
  const { player: currentPlayer } = useAuth();
  const navigate = useNavigate();

  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('eloRating');
  const [limit, setLimit] = useState(100);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    loadLeaderboard();
  }, [filterType, limit]);

  const loadLeaderboard = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${API_URL}/players/leaderboard?type=${filterType}&limit=${limit}`
      );
      setLeaderboard(response.data.leaderboard);
      setLoading(false);
    } catch (error) {
      console.error('Load leaderboard error:', error);
      setLoading(false);
    }
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown className="rank-icon gold" size={24} />;
    if (rank === 2) return <Medal className="rank-icon silver" size={24} />;
    if (rank === 3) return <Award className="rank-icon bronze" size={24} />;
    return <span className="rank-number">#{rank}</span>;
  };

  const getRatingValue = (player) => {
    if (filterType === 'eloRating') return player.eloRating;
    return player.ratings[filterType] || 0;
  };

  const filterOptions = [
    { value: 'eloRating', label: 'Overall' },
    { value: 'blitz', label: 'Blitz' },
    { value: 'rapid', label: 'Rapid' },
    { value: 'classical', label: 'Classical' }
  ];

  if (loading) {
    return <LoadingSpinner message="Loading leaderboard..." />;
  }

  return (
    <div className="leaderboard-page">
      <div className="leaderboard-container">
        <div className="leaderboard-header">
          <div className="header-title">
            <Trophy size={40} />
            <h1>Global Leaderboard</h1>
          </div>
          <p className="header-subtitle">
            Top {limit} players worldwide
          </p>
        </div>

        <div className="leaderboard-filters">
          <div className="filter-group">
            <Filter size={20} />
            <span>Filter by:</span>
            <div className="filter-buttons">
              {filterOptions.map((option) => (
                <button
                  key={option.value}
                  className={`filter-btn ${filterType === option.value ? 'active' : ''}`}
                  onClick={() => setFilterType(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <select
            className="limit-select"
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
          >
            <option value={50}>Top 50</option>
            <option value={100}>Top 100</option>
            <option value={200}>Top 200</option>
          </select>
        </div>

        {/* Top 3 Podium */}
        {leaderboard.length >= 3 && (
          <div className="podium">
            {/* 2nd Place */}
            <div 
              className="podium-place second"
              onClick={() => navigate(`/profile/${leaderboard[1]._id}`)}
            >
              <div className="podium-rank">
                <Medal className="rank-icon silver" size={32} />
              </div>
              <div className="podium-avatar silver">
                {leaderboard[1].userId?.username?.charAt(0).toUpperCase()}
              </div>
              <h3 className="podium-name">{leaderboard[1].userId?.username}</h3>
              <p className="podium-rating">{getRatingValue(leaderboard[1])}</p>
              <div className="podium-stats">
                <span>{leaderboard[1].gamesPlayed} games</span>
                <span>
                  {leaderboard[1].gamesPlayed > 0
                    ? ((leaderboard[1].gamesWon / leaderboard[1].gamesPlayed) * 100).toFixed(1)
                    : 0}% win
                </span>
              </div>
            </div>

            {/* 1st Place */}
            <div 
              className="podium-place first"
              onClick={() => navigate(`/profile/${leaderboard[0]._id}`)}
            >
              <div className="podium-rank">
                <Crown className="rank-icon gold" size={40} />
              </div>
              <div className="podium-avatar gold">
                {leaderboard[0].userId?.username?.charAt(0).toUpperCase()}
              </div>
              <h3 className="podium-name">{leaderboard[0].userId?.username}</h3>
              <p className="podium-rating">{getRatingValue(leaderboard[0])}</p>
              <div className="podium-stats">
                <span>{leaderboard[0].gamesPlayed} games</span>
                <span>
                  {leaderboard[0].gamesPlayed > 0
                    ? ((leaderboard[0].gamesWon / leaderboard[0].gamesPlayed) * 100).toFixed(1)
                    : 0}% win
                </span>
              </div>
            </div>

            {/* 3rd Place */}
            <div 
              className="podium-place third"
              onClick={() => navigate(`/profile/${leaderboard[2]._id}`)}
            >
              <div className="podium-rank">
                <Award className="rank-icon bronze" size={32} />
              </div>
              <div className="podium-avatar bronze">
                {leaderboard[2].userId?.username?.charAt(0).toUpperCase()}
              </div>
              <h3 className="podium-name">{leaderboard[2].userId?.username}</h3>
              <p className="podium-rating">{getRatingValue(leaderboard[2])}</p>
              <div className="podium-stats">
                <span>{leaderboard[2].gamesPlayed} games</span>
                <span>
                  {leaderboard[2].gamesPlayed > 0
                    ? ((leaderboard[2].gamesWon / leaderboard[2].gamesPlayed) * 100).toFixed(1)
                    : 0}% win
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Leaderboard Table */}
        <div className="leaderboard-table-container">
          <table className="leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Player</th>
                <th>Rating</th>
                <th>Games</th>
                <th>Win Rate</th>
                <th>Country</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((player, index) => {
                const isCurrentPlayer = player._id === currentPlayer?._id;
                const winRate = player.gamesPlayed > 0
                  ? ((player.gamesWon / player.gamesPlayed) * 100).toFixed(1)
                  : 0;

                return (
                  <tr
                    key={player._id}
                    className={`leaderboard-row ${isCurrentPlayer ? 'current-player' : ''}`}
                    onClick={() => navigate(`/profile/${player._id}`)}
                  >
                    <td className="rank-cell">
                      {getRankIcon(index + 1)}
                    </td>
                    <td className="player-cell">
                      <div className="player-info-row">
                        <div className="player-avatar-small">
                          {player.userId?.username?.charAt(0).toUpperCase()}
                        </div>
                        <span className="player-username">
                          {player.userId?.username}
                          {isCurrentPlayer && <span className="you-badge">YOU</span>}
                        </span>
                      </div>
                    </td>
                    <td className="rating-cell">
                      <span className="rating-value">{getRatingValue(player)}</span>
                    </td>
                    <td>{player.gamesPlayed}</td>
                    <td>
                      <span className={`win-rate ${winRate >= 50 ? 'positive' : ''}`}>
                        {winRate}%
                      </span>
                    </td>
                    <td>{player.userId?.country || 'Unknown'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardPage;