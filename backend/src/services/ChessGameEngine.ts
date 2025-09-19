// services/ChessGameEngine.ts
import { Chess } from 'chess.js';
import { Game, Move, GameStatus, MoveResult } from '../types/game';

export class ChessGameEngine {
  private chess: Chess;

  constructor(fen?: string) {
    this.chess = new Chess(fen);
  }

  makeMove(from: string, to: string, promotion?: string): MoveResult {
    try {
      const move = this.chess.move({
        from,
        to,
        promotion
      });

      if (move) {
        return {
          success: true,
          move: {
            from: move.from,
            to: move.to,
            piece: move.piece,
            captured: move.captured,
            promotion: move.promotion,
            san: move.san
          }
        };
      } else {
        return {
          success: false,
          error: 'Invalid move'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: (error as Error).message
      };
    }
  }

  undoMove(): Move | null {
    const undoneMove = this.chess.undo();
    if (undoneMove) {
      return {
        from: undoneMove.from,
        to: undoneMove.to,
        piece: undoneMove.piece,
        captured: undoneMove.captured,
        promotion: undoneMove.promotion,
        san: undoneMove.san
      };
    }
    return null;
  }

  getFen(): string {
    return this.chess.fen();
  }

  getPgn(): string {
    return this.chess.pgn();
  }

  getTurn(): 'w' | 'b' {
    return this.chess.turn();
  }

  isCheck(): boolean {
    return this.chess.inCheck();
  }

  isCheckmate(): boolean {
    return this.chess.isCheckmate();
  }

  isStalemate(): boolean {
    return this.chess.isStalemate();
  }

  isDraw(): boolean {
    return this.chess.isDraw();
  }

  isGameOver(): boolean {
    return this.chess.isGameOver();
  }

  getGameStatus(): GameStatus {
    if (this.chess.isCheckmate()) {
      return 'checkmate';
    }
    if (this.chess.isStalemate()) {
      return 'stalemate';
    }
    if (this.chess.isDraw()) {
      return 'draw';
    }
    return 'playing';
  }

  getValidMoves(square?: string): string[] {
    return this.chess.moves({
      square: square as any,
      verbose: false
    });
  }

  getValidMovesVerbose(square?: string): any[] {
    return this.chess.moves({
      square: square as any,
      verbose: true
    });
  }

  getPiece(square: string): any {
    return this.chess.get(square as any);
  }

  reset(): void {
    this.chess.reset();
  }

  loadFromFen(fen: string): boolean {
    try {
      this.chess.load(fen);
      return true;
    } catch {
      return false;
    }
  }

  loadFromPgn(pgn: string): boolean {
    try {
      this.chess.loadPgn(pgn);
      return true;
    } catch {
      return false;
    }
  }

  getHistory(): Move[] {
    const history = this.chess.history({ verbose: true });
    return history.map(move => ({
      from: move.from,
      to: move.to,
      piece: move.piece,
      captured: move.captured,
      promotion: move.promotion,
      san: move.san
    }));
  }
}