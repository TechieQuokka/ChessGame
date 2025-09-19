// types/game.ts
export type PieceType = 'p' | 'r' | 'n' | 'b' | 'q' | 'k';
export type PieceColor = 'w' | 'b';

export interface Move {
  from: string;
  to: string;
  piece: PieceType;
  captured?: PieceType;
  promotion?: PieceType;
  san: string;
}

export interface Game {
  id: string;
  whitePlayerId?: string;
  blackPlayerId?: string;
  fen: string;
  pgn: string;
  moves: Move[];
  status: GameStatus;
  currentPlayer: PieceColor;
  gameMode: 'local' | 'online';
  createdAt: string;
  updatedAt: string;
  endedAt?: string;
  winner?: 'white' | 'black' | 'draw';
}

export type GameStatus =
  | 'waiting'
  | 'playing'
  | 'checkmate'
  | 'stalemate'
  | 'draw'
  | 'resigned'
  | 'timeout';

export interface Player {
  id: string;
  socketId: string;
  name?: string;
  color?: PieceColor;
  gameId?: string;
  connected: boolean;
  joinedAt: string;
}

export interface MoveResult {
  success: boolean;
  move?: Move;
  game?: Game;
  error?: string;
}

export interface JoinResult {
  success: boolean;
  game?: Game;
  yourColor?: PieceColor;
  opponent?: Player;
  error?: string;
}