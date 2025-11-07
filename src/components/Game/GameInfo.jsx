import React from 'react';
import { Clock, User, Trophy } from 'lucide-react';
import './GameInfo.css';

const GameInfo = ({ 
  whitePlayer, 
  blackPlayer, 
  whiteTime, 
  blackTime, 
  currentTurn,
  gameType 
}) => {
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="game-info">
      <div className="game-type-badge">
        <Trophy size={16} />
        <span>{gameType || 'Rapid'}</span>
      </div>

      <div className={`player-info ${currentTurn === 'black' ? 'active' : ''}`}>
        <div className="player-details">
          <div className="player-avatar black">
            <User size={24} />
          </div>
          <div className="player-data">
            <h3 className="player-name">{blackPlayer?.username || 'Black Player'}</h3>
            <p className="player-rating">
              ELO: {blackPlayer?.eloRating || 1200}
            </p>
          </div>
        </div>
        <div className="player-time">
          <Clock size={18} />
          <span className="time-display">{formatTime(blackTime)}</span>
        </div>
      </div>

      <div className="turn-indicator">
        <div className={`turn-dot ${currentTurn === 'white' ? 'white-turn' : 'black-turn'}`}></div>
        <span>{currentTurn === 'white' ? "White's Turn" : "Black's Turn"}</span>
      </div>

      <div className={`player-info ${currentTurn === 'white' ? 'active' : ''}`}>
        <div className="player-details">
          <div className="player-avatar white">
            <User size={24} />
          </div>
          <div className="player-data">
            <h3 className="player-name">{whitePlayer?.username || 'White Player'}</h3>
            <p className="player-rating">
              ELO: {whitePlayer?.eloRating || 1200}
            </p>
          </div>
        </div>
        <div className="player-time">
          <Clock size={18} />
          <span className="time-display">{formatTime(whiteTime)}</span>
        </div>
      </div>
    </div>
  );
};

export default GameInfo;