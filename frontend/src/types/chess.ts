// types/chess.ts
export type PieceType = 'p' | 'r' | 'n' | 'b' | 'q' | 'k';
export type PieceColor = 'w' | 'b';
export type Square = string; // 'a1', 'e4', etc.

export interface ChessPiece {
  type: PieceType;
  color: PieceColor;
}

export interface Move {
  from: Square;
  to: Square;
  piece: PieceType;
  captured?: PieceType;
  promotion?: PieceType;
  san: string;
}

export interface GameState {
  fen: string;
  pgn: string;
  turn: PieceColor;
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  isGameOver: boolean;
  moveHistory: Move[];
  gameStatus: GameStatus;
}

export type GameStatus =
  | 'playing'
  | 'check'
  | 'white_wins'
  | 'black_wins'
  | 'stalemate'
  | 'draw';

export interface Position {
  file: number; // 0-7 (a-h)
  rank: number; // 0-7 (1-8)
}

export interface GameInfo {
  id: string;
  whitePlayer?: string;
  blackPlayer?: string;
  status: GameStatus;
  currentPlayer: PieceColor;
  createdAt: string;
}

export interface CapturedPieces {
  white: ChessPiece[];
  black: ChessPiece[];
}