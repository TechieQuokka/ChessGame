// components/Game/GameInfo.tsx
import React from 'react';
import { GameState, CapturedPieces } from '../../types/chess';
import './GameInfo.css';

interface GameInfoProps {
  gameState: GameState;
  capturedPieces: CapturedPieces;
}

const GameInfo: React.FC<GameInfoProps> = ({ gameState, capturedPieces }) => {
  const getCurrentPlayerName = () => {
    return gameState.turn === 'w' ? '백(White)' : '흑(Black)';
  };

  const getGameStatusText = () => {
    switch (gameState.gameStatus) {
      case 'playing':
        return gameState.isCheck ? `${getCurrentPlayerName()} 체크!` : `${getCurrentPlayerName()} 차례`;
      case 'check':
        return `${getCurrentPlayerName()} 체크!`;
      case 'white_wins':
        return '백 승리!';
      case 'black_wins':
        return '흑 승리!';
      case 'stalemate':
        return '스테일메이트 (무승부)';
      case 'draw':
        return '무승부';
      default:
        return `${getCurrentPlayerName()} 차례`;
    }
  };

  const getStatusClass = () => {
    if (gameState.isGameOver) {
      return 'game-over';
    }
    if (gameState.isCheck) {
      return 'check';
    }
    return 'playing';
  };

  const renderCapturedPieces = (pieces: any[], title: string) => {
    if (pieces.length === 0) return null;

    const pieceSymbols = {
      w: { k: '♔', q: '♕', r: '♖', b: '♗', n: '♘', p: '♙' },
      b: { k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' }
    };

    return (
      <div className="captured-pieces">
        <h4>{title}</h4>
        <div className="pieces-list">
          {pieces.map((piece, index) => (
            <span key={index} className={`captured-piece piece--${piece.color}`}>
              {pieceSymbols[piece.color as keyof typeof pieceSymbols][piece.type as keyof typeof pieceSymbols.w]}
            </span>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="game-info">
      <div className="game-status">
        <h2 className={`status-text ${getStatusClass()}`}>
          {getGameStatusText()}
        </h2>
      </div>

      <div className="game-stats">
        <div className="stat-item">
          <span className="stat-label">이동 수:</span>
          <span className="stat-value">{Math.ceil(gameState.moveHistory.length / 2)}</span>
        </div>

        <div className="stat-item">
          <span className="stat-label">반복 수:</span>
          <span className="stat-value">{gameState.moveHistory.length}</span>
        </div>
      </div>

      <div className="captured-section">
        {renderCapturedPieces(capturedPieces.white, '잡힌 백 말')}
        {renderCapturedPieces(capturedPieces.black, '잡힌 흑 말')}
      </div>

      {gameState.isGameOver && (
        <div className="game-over-info">
          <h3>게임 종료</h3>
          <p>새 게임을 시작하거나 게임을 리셋하세요.</p>
        </div>
      )}
    </div>
  );
};

export default GameInfo;