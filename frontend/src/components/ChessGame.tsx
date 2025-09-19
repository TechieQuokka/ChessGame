// components/ChessGame.tsx
import React, { useState, useEffect } from 'react';
import ChessBoard from './Board/ChessBoard';
import GameInfo from './Game/GameInfo';
import GameControls from './Game/GameControls';
import GameModeSelector, { GameMode } from './Game/GameModeSelector';
import { useChessGame } from '../hooks/useChessGame';
import { getCapturedPieces } from '../utils/gameHelpers';
import { AILevel } from '../services/ChessAI';
import './ChessGame.css';

interface ChessGameProps {
  gameMode?: 'local' | 'online';
}

const ChessGame: React.FC<ChessGameProps> = ({ gameMode: initialGameMode = 'local' }) => {
  const [selectedGameMode, setSelectedGameMode] = useState<GameMode>('human');
  const [selectedAILevel, setSelectedAILevel] = useState<AILevel>('beginner');
  const [gameStarted, setGameStarted] = useState(false);

  const {
    gameState,
    selectedSquare,
    validMoves,
    lastMove,
    isAIThinking,
    selectSquare,
    undoMove,
    resetGame,
    setAIDifficulty
  } = useChessGame(selectedGameMode, selectedAILevel);
  const [capturedPieces, setCapturedPieces] = useState(() => getCapturedPieces(gameState.moveHistory));

  // 게임 상태가 변경될 때마다 잡힌 말 정보 업데이트
  useEffect(() => {
    setCapturedPieces(getCapturedPieces(gameState.moveHistory));
  }, [gameState.moveHistory]);

  const handleNewGame = () => {
    resetGame();
    setGameStarted(true);
  };

  const handleBackToMenu = () => {
    setGameStarted(false);
    resetGame();
  };

  const handleUndo = () => {
    const success = undoMove();
    if (!success) {
      alert('되돌릴 수 있는 이동이 없습니다.');
    }
  };

  const handleModeChange = (mode: GameMode) => {
    setSelectedGameMode(mode);
  };

  const handleAILevelChange = (level: AILevel) => {
    setSelectedAILevel(level);
    setAIDifficulty(level);
  };

  const handleStartGame = () => {
    setGameStarted(true);
    resetGame();
  };

  const canUndo = gameState.moveHistory.length > 0 && selectedGameMode === 'human';

  if (!gameStarted) {
    return (
      <div className="chess-game">
        <div className="game-header">
          <h1>체스 게임</h1>
        </div>
        <GameModeSelector
          currentMode={selectedGameMode}
          currentAILevel={selectedAILevel}
          onModeChange={handleModeChange}
          onAILevelChange={handleAILevelChange}
          onStartGame={handleStartGame}
        />
      </div>
    );
  }

  return (
    <div className="chess-game">
      <div className="game-header">
        <h1>체스 게임</h1>
        <div className="game-mode">
          {selectedGameMode === 'human' ? '👥 사람과 대전' : '🤖 AI와 대전'}
          {selectedGameMode === 'ai' && ` (${selectedAILevel})`}
          {isAIThinking && ' - AI가 생각 중...'}
        </div>
        <button className="back-to-menu-button" onClick={handleBackToMenu}>
          메뉴로 돌아가기
        </button>
      </div>

      <div className="game-content">
        <div className="game-board-section">
          <ChessBoard
            gameState={gameState}
            selectedSquare={selectedSquare}
            validMoves={validMoves}
            lastMove={lastMove ? { from: lastMove.from, to: lastMove.to } : null}
            onSquareClick={selectSquare}
            orientation="white"
          />
        </div>

        <div className="game-info-section">
          <GameInfo
            gameState={gameState}
            capturedPieces={capturedPieces}
          />

          <GameControls
            onNewGame={handleNewGame}
            onUndo={handleUndo}
            canUndo={canUndo}
            isGameOver={gameState.isGameOver}
          />

        </div>
      </div>

      {gameState.isGameOver && (
        <div className="game-over-overlay">
          <div className="game-over-modal">
            <h2>게임 종료!</h2>
            <p className="game-result">
              {gameState.gameStatus === 'white_wins' && '백 승리!'}
              {gameState.gameStatus === 'black_wins' && '흑 승리!'}
              {gameState.gameStatus === 'stalemate' && '스테일메이트 - 무승부'}
              {gameState.gameStatus === 'draw' && '무승부'}
            </p>
            <button
              className="new-game-button"
              onClick={handleNewGame}
            >
              새 게임 시작
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChessGame;