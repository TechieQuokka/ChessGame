// components/Game/GameControls.tsx
import React from 'react';
import './GameControls.css';

interface GameControlsProps {
  onNewGame: () => void;
  onUndo: () => void;
  canUndo: boolean;
  isGameOver: boolean;
}

const GameControls: React.FC<GameControlsProps> = ({
  onNewGame,
  onUndo,
  canUndo,
  isGameOver
}) => {
  return (
    <div className="game-controls">
      <h3>게임 컨트롤</h3>

      <div className="controls-grid">
        <button
          className="control-button primary"
          onClick={onNewGame}
        >
          새 게임
        </button>

        <button
          className={`control-button ${canUndo ? 'secondary' : 'disabled'}`}
          onClick={onUndo}
          disabled={!canUndo}
        >
          되돌리기
        </button>
      </div>

      {isGameOver && (
        <div className="game-over-message">
          <p>게임이 종료되었습니다!</p>
          <p>새 게임을 시작해보세요.</p>
        </div>
      )}

      <div className="help-section">
        <h4>도움말</h4>
        <ul className="help-list">
          <li>말을 클릭하여 선택하세요</li>
          <li>이동 가능한 위치가 녹색으로 표시됩니다</li>
          <li>목표 위치를 클릭하여 이동하세요</li>
          <li>체크 상태에서는 킹이 빨간색으로 표시됩니다</li>
        </ul>
      </div>
    </div>
  );
};

export default GameControls;