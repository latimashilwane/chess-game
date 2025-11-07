import React, { useRef, useEffect } from 'react';
import { History } from 'lucide-react';
import './GameInfo.css';

const MoveHistory = ({ moves }) => {
  const movesEndRef = useRef(null);

  const scrollToBottom = () => {
    movesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [moves]);

  const formatMoves = () => {
    const formattedMoves = [];
    for (let i = 0; i < moves.length; i += 2) {
      formattedMoves.push({
        number: Math.floor(i / 2) + 1,
        white: moves[i],
        black: moves[i + 1] || null
      });
    }
    return formattedMoves;
  };

  return (
    <div className="move-history">
      <div className="move-history-header">
        <History size={20} />
        <h3>Move History</h3>
      </div>

      <div className="move-history-content">
        {formatMoves().length === 0 ? (
          <div className="no-moves">
            <p>No moves yet. Start the game!</p>
          </div>
        ) : (
          <div className="moves-list">
            {formatMoves().map((move) => (
              <div key={move.number} className="move-row">
                <span className="move-number">{move.number}.</span>
                <span className="move-notation white-move">
                  {move.white?.notation || '-'}
                </span>
                <span className="move-notation black-move">
                  {move.black?.notation || '-'}
                </span>
              </div>
            ))}
            <div ref={movesEndRef} />
          </div>
        )}
      </div>
    </div>
  );
};

export default MoveHistory;