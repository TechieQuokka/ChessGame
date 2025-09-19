// services/GameService.ts
import { v4 as uuidv4 } from 'uuid';
import { Game, Player, Move, GameStatus, MoveResult, JoinResult } from '../types/game';
import { ChessGameEngine } from './ChessGameEngine';
import { JsonDatabase } from '../utils/database';

export class GameService {
  private games: Map<string, Game> = new Map();
  private players: Map<string, Player> = new Map();
  private gameEngines: Map<string, ChessGameEngine> = new Map();
  private database: JsonDatabase;

  constructor() {
    this.database = new JsonDatabase();
  }

  async createGame(gameMode: 'local' | 'online', playerId?: string): Promise<Game> {
    const gameId = uuidv4();
    const now = new Date().toISOString();
    const engine = new ChessGameEngine();

    const game: Game = {
      id: gameId,
      whitePlayerId: gameMode === 'online' ? playerId : undefined,
      blackPlayerId: undefined,
      fen: engine.getFen(),
      pgn: engine.getPgn(),
      moves: [],
      status: gameMode === 'online' ? 'waiting' : 'playing',
      currentPlayer: 'w',
      gameMode,
      createdAt: now,
      updatedAt: now
    };

    this.games.set(gameId, game);
    this.gameEngines.set(gameId, engine);

    // 데이터베이스에 저장
    await this.database.saveGame(game);

    return game;
  }

  getGame(gameId: string): Game | null {
    return this.games.get(gameId) || null;
  }

  async getAllGames(): Promise<Game[]> {
    return await this.database.getGames();
  }

  async makeMove(gameId: string, from: string, to: string, promotion?: string): Promise<MoveResult> {
    const game = this.games.get(gameId);
    const engine = this.gameEngines.get(gameId);

    if (!game || !engine) {
      return {
        success: false,
        error: 'Game not found'
      };
    }

    if (game.status !== 'playing') {
      return {
        success: false,
        error: 'Game is not active'
      };
    }

    const moveResult = engine.makeMove(from, to, promotion);

    if (moveResult.success && moveResult.move) {
      // 게임 상태 업데이트
      game.fen = engine.getFen();
      game.pgn = engine.getPgn();
      game.moves = engine.getHistory();
      game.currentPlayer = engine.getTurn();
      game.status = engine.getGameStatus();
      game.updatedAt = new Date().toISOString();

      // 게임이 끝났으면 승자 설정
      if (engine.isGameOver()) {
        if (engine.isCheckmate()) {
          game.winner = engine.getTurn() === 'w' ? 'black' : 'white';
        } else {
          game.winner = 'draw';
        }
        game.endedAt = new Date().toISOString();
      }

      // 데이터베이스에 저장
      await this.database.saveGame(game);

      return {
        success: true,
        move: moveResult.move,
        game
      };
    } else {
      return moveResult;
    }
  }

  joinGame(gameId: string, playerId: string): JoinResult {
    const game = this.games.get(gameId);

    if (!game) {
      return {
        success: false,
        error: 'Game not found'
      };
    }

    if (game.gameMode === 'local') {
      return {
        success: false,
        error: 'Cannot join local game'
      };
    }

    // 이미 게임에 참여한 플레이어인지 확인
    if (game.whitePlayerId === playerId || game.blackPlayerId === playerId) {
      const yourColor = game.whitePlayerId === playerId ? 'w' : 'b';
      const opponentId = yourColor === 'w' ? game.blackPlayerId : game.whitePlayerId;
      const opponent = opponentId ? this.players.get(opponentId) : undefined;

      return {
        success: true,
        game,
        yourColor,
        opponent
      };
    }

    // 새로운 플레이어 참가
    if (!game.blackPlayerId && game.whitePlayerId !== playerId) {
      game.blackPlayerId = playerId;
      game.status = 'playing';
      game.updatedAt = new Date().toISOString();

      const opponent = game.whitePlayerId ? this.players.get(game.whitePlayerId) : undefined;

      return {
        success: true,
        game,
        yourColor: 'b',
        opponent
      };
    }

    return {
      success: false,
      error: 'Game is full'
    };
  }

  addPlayer(player: Player): void {
    this.players.set(player.id, player);
  }

  removePlayer(playerId: string): void {
    this.players.delete(playerId);
  }

  getPlayer(playerId: string): Player | null {
    return this.players.get(playerId) || null;
  }

  updatePlayerConnection(playerId: string, connected: boolean): void {
    const player = this.players.get(playerId);
    if (player) {
      player.connected = connected;
    }
  }

  resignGame(gameId: string, playerId: string): Game | null {
    const game = this.games.get(gameId);

    if (!game) {
      return null;
    }

    if (game.whitePlayerId !== playerId && game.blackPlayerId !== playerId) {
      return null;
    }

    game.status = 'resigned';
    game.winner = game.whitePlayerId === playerId ? 'black' : 'white';
    game.endedAt = new Date().toISOString();
    game.updatedAt = new Date().toISOString();

    return game;
  }

  offerDraw(gameId: string, playerId: string): boolean {
    const game = this.games.get(gameId);

    if (!game) {
      return false;
    }

    if (game.whitePlayerId !== playerId && game.blackPlayerId !== playerId) {
      return false;
    }

    return true;
  }

  acceptDraw(gameId: string): Game | null {
    const game = this.games.get(gameId);

    if (!game) {
      return null;
    }

    game.status = 'draw';
    game.winner = 'draw';
    game.endedAt = new Date().toISOString();
    game.updatedAt = new Date().toISOString();

    return game;
  }

  getWaitingGames(): Game[] {
    return Array.from(this.games.values()).filter(game =>
      game.status === 'waiting' && game.gameMode === 'online'
    );
  }

  cleanupGame(gameId: string): void {
    this.games.delete(gameId);
    this.gameEngines.delete(gameId);
  }
}