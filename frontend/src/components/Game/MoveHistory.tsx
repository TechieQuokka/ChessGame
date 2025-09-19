// components/Game/MoveHistory.tsx
import React from 'react';
import { Move } from '../../types/chess';
import './MoveHistory.css';

interface MoveHistoryProps {
  moves: Move[];
  currentMoveIndex?: number;
  onMoveClick?: (moveIndex: number) => void;
}

const MoveHistory: React.FC<MoveHistoryProps> = ({
  moves,
  currentMoveIndex = -1,
  onMoveClick
}) => {
  if (moves.length === 0) {
    return (
      <div className="move-history">
        <h3>기보</h3>
        <div className="no-moves">
          아직 이동이 없습니다.
        </div>
      </div>
    );
  }

  // 이동을 턴별로 그룹화 (백, 흑 한 쌍씩)
  const movePairs = [];
  for (let i = 0; i < moves.length; i += 2) {
    const whiteMove = moves[i];
    const blackMove = moves[i + 1];
    movePairs.push({
      moveNumber: Math.floor(i / 2) + 1,
      white: whiteMove,
      black: blackMove
    });
  }

  const handleMoveClick = (moveIndex: number) => {
    if (onMoveClick) {
      onMoveClick(moveIndex);
    }
  };

  return (
    <div className="move-history">
      <h3>기보</h3>

      <div className="moves-container">
        <div className="moves-header">
          <span className="move-number-header">번호</span>
          <span className="white-move-header">백</span>
          <span className="black-move-header">흑</span>
        </div>

        <div className="moves-list">
          {movePairs.map((pair, pairIndex) => (
            <div key={pairIndex} className="move-pair">
              <span className="move-number">{pair.moveNumber}.</span>

              <span
                className={`move white-move ${
                  currentMoveIndex === pairIndex * 2 ? 'current' : ''
                } ${onMoveClick ? 'clickable' : ''}`}
                onClick={() => handleMoveClick(pairIndex * 2)}
              >
                {pair.white.san}
              </span>

              {pair.black ? (
                <span
                  className={`move black-move ${
                    currentMoveIndex === pairIndex * 2 + 1 ? 'current' : ''
                  } ${onMoveClick ? 'clickable' : ''}`}
                  onClick={() => handleMoveClick(pairIndex * 2 + 1)}
                >
                  {pair.black.san}
                </span>
              ) : (
                <span className="move black-move empty">-</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="history-info">
        <p className="total-moves">
          총 {moves.length}수 ({Math.ceil(moves.length / 2)}턴)
        </p>
      </div>
    </div>
  );
};

export default MoveHistory;