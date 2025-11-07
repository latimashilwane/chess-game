import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Menu, X, User, LogOut, Trophy, Home, Gamepad2 } from 'lucide-react';
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated, user, player, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <Gamepad2 size={32} />
          <span>ChessMaster</span>
        </Link>

        <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <Link to="/" className="navbar-link" onClick={() => setIsMenuOpen(false)}>
            <Home size={20} />
            <span>Home</span>
          </Link>

          {isAuthenticated && (
            <>
              <Link to="/lobby" className="navbar-link" onClick={() => setIsMenuOpen(false)}>
                <Gamepad2 size={20} />
                <span>Play</span>
              </Link>

              <Link to="/leaderboard" className="navbar-link" onClick={() => setIsMenuOpen(false)}>
                <Trophy size={20} />
                <span>Leaderboard</span>
              </Link>
            </>
          )}
        </div>

        <div className="navbar-actions">
          {isAuthenticated ? (
            <div className="user-menu">
              <Link 
                to={`/profile/${player?._id}`} 
                className="user-profile"
                onClick={() => setIsMenuOpen(false)}
              >
                <User size={20} />
                <div className="user-info">
                  <span className="username">{user?.username}</span>
                  <span className="user-rating">ELO: {player?.eloRating || 1200}</span>
                </div>
              </Link>
              <button onClick={handleLogout} className="btn-logout">
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/?tab=login" className="btn btn-outline">Login</Link>
              <Link to="/?tab=register" className="btn btn-primary">Sign Up</Link>
            </div>
          )}
        </div>

        <button className="mobile-menu-toggle" onClick={toggleMenu}>
          {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>
    </nav>
  );
};

export default Navbar;