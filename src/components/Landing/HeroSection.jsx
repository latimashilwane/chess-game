import React from 'react';
import { Link } from 'react-router-dom';
import { Crown, Zap, Users } from 'lucide-react';
import './LandingPage.css';

const HeroSection = () => {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <div className="hero-badge">
          <Crown size={24} />
          <span>World's Best Online Chess Platform</span>
        </div>
        
        <h1 className="hero-title">
          Master the Game of
          <span className="highlight"> Kings</span>
        </h1>
        
        <p className="hero-description">
          Challenge players worldwide, improve your ELO rating, and become a chess grandmaster. 
          Play against AI or compete in real-time multiplayer matches.
        </p>

        <div className="hero-stats">
          <div className="stat-item">
            <Users size={32} />
            <div className="stat-info">
              <span className="stat-number">10K+</span>
              <span className="stat-label">Active Players</span>
            </div>
          </div>
          <div className="stat-item">
            <Zap size={32} />
            <div className="stat-info">
              <span className="stat-number">50K+</span>
              <span className="stat-label">Games Played</span>
            </div>
          </div>
        </div>

        <div className="hero-actions">
          <a href="#auth-section" className="btn btn-primary btn-large">
            Start Playing Now
          </a>
          <Link to="/leaderboard" className="btn btn-outline btn-large">
            View Leaderboard
          </Link>
        </div>
      </div>

      <div className="hero-visual">
        <div className="chess-board-preview">
          {[...Array(64)].map((_, i) => (
            <div
              key={i}
              className={`chess-square ${(Math.floor(i / 8) + i) % 2 === 0 ? 'light' : 'dark'}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;