// components/Game/GameModeSelector.tsx
import React from 'react';
import { AILevel } from '../../services/ChessAI';
import './GameModeSelector.css';

export type GameMode = 'human' | 'ai';

interface GameModeSelectorProps {
  currentMode: GameMode;
  currentAILevel: AILevel;
  onModeChange: (mode: GameMode) => void;
  onAILevelChange: (level: AILevel) => void;
  onStartGame: () => void;
}

const GameModeSelector: React.FC<GameModeSelectorProps> = ({
  currentMode,
  currentAILevel,
  onModeChange,
  onAILevelChange,
  onStartGame
}) => {
  return (
    <div className="game-mode-selector">
      <h2>게임 모드 선택</h2>

      <div className="mode-options">
        <div className="mode-option">
          <label className={`mode-label ${currentMode === 'human' ? 'selected' : ''}`}>
            <input
              type="radio"
              name="gameMode"
              value="human"
              checked={currentMode === 'human'}
              onChange={() => onModeChange('human')}
            />
            <div className="mode-content">
              <h3>👥 사람과 대전</h3>
              <p>같은 화면에서 번갈아 가며 플레이</p>
            </div>
          </label>
        </div>

        <div className="mode-option">
          <label className={`mode-label ${currentMode === 'ai' ? 'selected' : ''}`}>
            <input
              type="radio"
              name="gameMode"
              value="ai"
              checked={currentMode === 'ai'}
              onChange={() => onModeChange('ai')}
            />
            <div className="mode-content">
              <h3>🤖 AI와 대전</h3>
              <p>컴퓨터 상대와 체스 대전</p>
            </div>
          </label>
        </div>
      </div>

      {currentMode === 'ai' && (
        <div className="ai-settings">
          <h3>AI 난이도 설정</h3>
          <div className="difficulty-options">
            <label className={`difficulty-label ${currentAILevel === 'beginner' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="aiLevel"
                value="beginner"
                checked={currentAILevel === 'beginner'}
                onChange={() => onAILevelChange('beginner')}
              />
              <div className="difficulty-content">
                <span className="difficulty-icon">🌱</span>
                <div>
                  <div className="difficulty-name">초급</div>
                  <div className="difficulty-desc">체스를 처음 배우는 분들에게</div>
                </div>
              </div>
            </label>

            <label className={`difficulty-label ${currentAILevel === 'intermediate' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="aiLevel"
                value="intermediate"
                checked={currentAILevel === 'intermediate'}
                onChange={() => onAILevelChange('intermediate')}
              />
              <div className="difficulty-content">
                <span className="difficulty-icon">⚡</span>
                <div>
                  <div className="difficulty-name">중급</div>
                  <div className="difficulty-desc">어느 정도 익숙한 플레이어에게</div>
                </div>
              </div>
            </label>

            <label className={`difficulty-label ${currentAILevel === 'advanced' ? 'selected' : ''}`}>
              <input
                type="radio"
                name="aiLevel"
                value="advanced"
                checked={currentAILevel === 'advanced'}
                onChange={() => onAILevelChange('advanced')}
              />
              <div className="difficulty-content">
                <span className="difficulty-icon">🔥</span>
                <div>
                  <div className="difficulty-name">고급</div>
                  <div className="difficulty-desc">도전적인 AI와 대전</div>
                </div>
              </div>
            </label>
          </div>
        </div>
      )}

      <div className="start-button-container">
        <button
          className="start-game-button"
          onClick={onStartGame}
        >
          게임 시작
        </button>
      </div>

      <div className="game-info">
        <h4>게임 규칙</h4>
        <ul>
          <li>당신은 항상 백(하얀 말)으로 플레이합니다</li>
          <li>백이 먼저 시작합니다</li>
          <li>말을 클릭하여 선택하고, 이동할 위치를 클릭하세요</li>
          <li>녹색으로 표시된 칸으로만 이동할 수 있습니다</li>
        </ul>
      </div>
    </div>
  );
};

export default GameModeSelector;