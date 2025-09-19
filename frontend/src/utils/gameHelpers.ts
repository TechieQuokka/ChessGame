// utils/gameHelpers.ts
import { GameState, CapturedPieces, Move } from '../types/chess';

export const getCapturedPieces = (moves: Move[]): CapturedPieces => {
  const captured: CapturedPieces = {
    white: [],
    black: []
  };

  moves.forEach(move => {
    if (move.captured) {
      // 이동한 말의 색상과 반대 색상의 말이 잡힌 것
      if (move.piece) {
        // Chess.js의 Move 객체에서 color 속성을 직접 가져올 수 없으므로
        // 턴 순서를 이용해 추정 (홀수 번째는 백, 짝수 번째는 흑)
        const moveIndex = moves.indexOf(move);
        const isWhiteMove = moveIndex % 2 === 0;

        if (isWhiteMove) {
          // 백이 이동했으므로 흑 말이 잡힘
          captured.black.push({
            type: move.captured,
            color: 'b'
          });
        } else {
          // 흑이 이동했으므로 백 말이 잡힘
          captured.white.push({
            type: move.captured,
            color: 'w'
          });
        }
      }
    }
  });

  return captured;
};

export const formatGameTime = (milliseconds: number): string => {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}:${(minutes % 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
  } else {
    return `${minutes}:${(seconds % 60).toString().padStart(2, '0')}`;
  }
};

export const getPieceValue = (pieceType: string): number => {
  const values: { [key: string]: number } = {
    'p': 1,   // 폰
    'n': 3,   // 나이트
    'b': 3,   // 비숍
    'r': 5,   // 룩
    'q': 9,   // 퀸
    'k': 0    // 킹 (잡힐 수 없음)
  };

  return values[pieceType] || 0;
};

export const calculateMaterialBalance = (capturedPieces: CapturedPieces): {
  white: number;
  black: number;
  advantage: 'white' | 'black' | 'equal';
  difference: number;
} => {
  const whiteValue = capturedPieces.white.reduce((sum, piece) => sum + getPieceValue(piece.type), 0);
  const blackValue = capturedPieces.black.reduce((sum, piece) => sum + getPieceValue(piece.type), 0);

  const difference = blackValue - whiteValue; // 백이 잡은 말의 가치 - 흑이 잡은 말의 가치

  let advantage: 'white' | 'black' | 'equal';
  if (difference > 0) {
    advantage = 'white';
  } else if (difference < 0) {
    advantage = 'black';
  } else {
    advantage = 'equal';
  }

  return {
    white: whiteValue,
    black: blackValue,
    advantage,
    difference: Math.abs(difference)
  };
};

export const isSquareLight = (square: string): boolean => {
  const file = square.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = parseInt(square[1]) - 1;
  return (file + rank) % 2 === 0;
};

export const squareToCoordinates = (square: string): { x: number; y: number } => {
  const file = square.charCodeAt(0) - 'a'.charCodeAt(0);
  const rank = parseInt(square[1]) - 1;
  return { x: file, y: rank };
};

export const coordinatesToSquare = (x: number, y: number): string => {
  const file = String.fromCharCode('a'.charCodeAt(0) + x);
  const rank = (y + 1).toString();
  return file + rank;
};

export const getGameResult = (gameState: GameState): string => {
  switch (gameState.gameStatus) {
    case 'white_wins':
      return '1-0';
    case 'black_wins':
      return '0-1';
    case 'draw':
    case 'stalemate':
      return '1/2-1/2';
    default:
      return '*';
  }
};

export const formatMoveTime = (timestamp: string): string => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString();
};