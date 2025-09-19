// types/socket.ts
import { Game, Player, Move } from './game';

export interface ClientToServerEvents {
  'join-game': (data: JoinGameData) => void;
  'create-game': (data: CreateGameData) => void;
  'make-move': (data: MakeMoveData) => void;
  'resign': (gameId: string) => void;
  'offer-draw': (gameId: string) => void;
  'accept-draw': (gameId: string) => void;
  'decline-draw': (gameId: string) => void;
  'disconnect': () => void;
}

export interface ServerToClientEvents {
  'game-joined': (data: GameJoinedData) => void;
  'game-created': (data: GameCreatedData) => void;
  'move-made': (data: MoveMadeData) => void;
  'game-over': (data: GameOverData) => void;
  'player-joined': (data: PlayerJoinedData) => void;
  'player-left': (data: PlayerLeftData) => void;
  'draw-offered': (data: DrawOfferedData) => void;
  'error': (error: string) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  playerId?: string;
  gameId?: string;
}

// Event data interfaces
export interface JoinGameData {
  gameId: string;
  playerName?: string;
}

export interface CreateGameData {
  playerName?: string;
}

export interface MakeMoveData {
  gameId: string;
  from: string;
  to: string;
  promotion?: string;
}

export interface GameJoinedData {
  game: Game;
  yourColor: 'w' | 'b';
  opponent?: Player;
}

export interface GameCreatedData {
  game: Game;
  yourColor: 'w' | 'b';
}

export interface MoveMadeData {
  game: Game;
  move: Move;
  byPlayer: 'w' | 'b';
}

export interface GameOverData {
  game: Game;
  winner?: 'white' | 'black' | 'draw';
  reason: 'checkmate' | 'stalemate' | 'draw' | 'resigned' | 'timeout' | 'waiting';
}

export interface PlayerJoinedData {
  player: Player;
  game: Game;
}

export interface PlayerLeftData {
  playerId: string;
  gameId: string;
}

export interface DrawOfferedData {
  gameId: string;
  byPlayer: 'w' | 'b';
}