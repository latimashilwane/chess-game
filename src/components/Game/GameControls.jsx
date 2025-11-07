import React, { useState } from 'react';
import { Flag, RotateCcw, Share2, Settings } from 'lucide-react';
import Modal from '../Common/Modal';
import './GameControls.css';

const GameControls = ({ onResign, onOfferDraw, onShare, gameId }) => {
  const [showResignConfirm, setShowResignConfirm] = useState(false);
  const [showDrawOffer, setShowDrawOffer] = useState(false);

  const handleResign = () => {
    onResign();
    setShowResignConfirm(false);
  };

  const handleOfferDraw = () => {
    onOfferDraw();
    setShowDrawOffer(false);
  };

  const handleShare = () => {
    const gameUrl = `${window.location.origin}/game/${gameId}`;
    navigator.clipboard.writeText(gameUrl);
    alert('Game link copied to clipboard!');
  };

  return (
    <div className="game-controls">
      <button 
        className="control-btn resign-btn"
        onClick={() => setShowResignConfirm(true)}
      >
        <Flag size={20} />
        <span>Resign</span>
      </button>

      <button 
        className="control-btn draw-btn"
        onClick={() => setShowDrawOffer(true)}
      >
        <RotateCcw size={20} />
        <span>Offer Draw</span>
      </button>

      <button 
        className="control-btn share-btn"
        onClick={handleShare}
      >
        <Share2 size={20} />
        <span>Share</span>
      </button>

      <button className="control-btn settings-btn">
        <Settings size={20} />
        <span>Settings</span>
      </button>

      {/* Resign Confirmation Modal */}
      <Modal
        isOpen={showResignConfirm}
        onClose={() => setShowResignConfirm(false)}
        title="Resign Game"
        size="small"
      >
        <div className="confirm-dialog">
          <p>Are you sure you want to resign? This will end the game and count as a loss.</p>
          <div className="confirm-actions">
            <button 
              className="btn btn-secondary"
              onClick={() => setShowResignConfirm(false)}
            >
              Cancel
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleResign}
            >
              Yes, Resign
            </button>
          </div>
        </div>
      </Modal>

      {/* Draw Offer Modal */}
      <Modal
        isOpen={showDrawOffer}
        onClose={() => setShowDrawOffer(false)}
        title="Offer Draw"
        size="small"
      >
        <div className="confirm-dialog">
          <p>Send a draw offer to your opponent?</p>
          <div className="confirm-actions">
            <button 
              className="btn btn-secondary"
              onClick={() => setShowDrawOffer(false)}
            >
              Cancel
            </button>
            <button 
              className="btn btn-primary"
              onClick={handleOfferDraw}
            >
              Send Offer
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default GameControls;