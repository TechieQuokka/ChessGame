# 체스 게임 엔진 및 로직 아키텍처

## 게임 엔진 개요

### 핵심 라이브러리: Chess.js
```bash
npm install chess.js
npm install @types/chess.js  # TypeScript 타입
```

Chess.js는 체스 게임 로직을 처리하는 검증된 라이브러리로:
- 모든 체스 규칙 구현 (캐슬링, 앙파상, 승진 등)
- FEN/PGN 형식 지원
- 이동 검증 및 게임 상태 확인
- 브라우저와 Node.js 모두 지원

## 게임 엔진 클래스 설계

### ChessGameEngine 클래스
```typescript
// services/ChessGameEngine.ts
import { Chess, Move, Square } from 'chess.js';

export class ChessGameEngine {
  private chess: Chess;
  private moveHistory: Move[] = [];
  private gameStartTime: Date;

  constructor(fen?: string) {
    this.chess = new Chess(fen);
    this.gameStartTime = new Date();
  }

  // === 기본 게임 조작 ===

  // 말 이동
  makeMove(from: Square, to: Square, promotion?: string): MoveResult {
    try {
      const move = this.chess.move({
        from,
        to,
        promotion
      });

      if (move) {
        this.moveHistory.push(move);
        return {
          success: true,
          move: move,
          gameState: this.getGameState()
        };
      } else {
        return {
          success: false,
          error: '유효하지 않은 이동입니다'
        };
      }
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // 이동 취소
  undoMove(): Move | null {
    const undoneMove = this.chess.undo();
    if (undoneMove) {
      this.moveHistory.pop();
    }
    return undoneMove;
  }

  // === 게임 상태 확인 ===

  // 현재 게임 상태 반환
  getGameState(): GameState {
    return {
      fen: this.chess.fen(),
      pgn: this.chess.pgn(),
      turn: this.chess.turn() === 'w' ? 'white' : 'black',
      isCheck: this.chess.inCheck(),
      isCheckmate: this.chess.isCheckmate(),
      isStalemate: this.chess.isStalemate(),
      isDraw: this.chess.isDraw(),
      isGameOver: this.chess.isGameOver(),
      moveHistory: [...this.moveHistory],
      gameStatus: this.determineGameStatus()
    };
  }

  // 게임 종료 상태 판정
  private determineGameStatus(): GameStatus {
    if (this.chess.isCheckmate()) {
      return this.chess.turn() === 'w' ? 'black_wins' : 'white_wins';
    }
    if (this.chess.isStalemate()) return 'stalemate';
    if (this.chess.isDraw()) return 'draw';
    if (this.chess.inCheck()) return 'check';
    return 'playing';
  }

  // === 이동 검증 및 도움 기능 ===

  // 특정 칸에서 가능한 이동들
  getValidMoves(square?: Square): string[] {
    return this.chess.moves({
      square,
      verbose: false
    });
  }

  // 특정 칸에서 가능한 이동들 (상세 정보 포함)
  getValidMovesVerbose(square?: Square): Move[] {
    return this.chess.moves({
      square,
      verbose: true
    });
  }

  // 이동이 유효한지 확인
  isValidMove(from: Square, to: Square): boolean {
    try {
      const move = this.chess.move({ from, to });
      if (move) {
        this.chess.undo(); // 테스트 이동 취소
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  // 특정 위치의 말 정보
  getPiece(square: Square) {
    return this.chess.get(square);
  }

  // === 게임 관리 ===

  // 새 게임 시작
  reset(): void {
    this.chess.reset();
    this.moveHistory = [];
    this.gameStartTime = new Date();
  }

  // FEN에서 게임 상태 로드
  loadFromFen(fen: string): boolean {
    try {
      this.chess.load(fen);
      return true;
    } catch {
      return false;
    }
  }

  // PGN에서 게임 로드
  loadFromPgn(pgn: string): boolean {
    try {
      this.chess.loadPgn(pgn);
      return true;
    } catch {
      return false;
    }
  }

  // === 고급 기능 ===

  // 게임 통계
  getGameStats(): GameStats {
    const moves = this.moveHistory;
    return {
      totalMoves: moves.length,
      capturedPieces: this.getCapturedPieces(),
      gameTime: Date.now() - this.gameStartTime.getTime(),
      checksGiven: moves.filter(m => m.san.includes('+')).length,
      castles: moves.filter(m => m.san.includes('O-O')).length
    };
  }

  // 잡힌 말들
  private getCapturedPieces(): CapturedPieces {
    const captured: CapturedPieces = {
      white: [],
      black: []
    };

    this.moveHistory.forEach(move => {
      if (move.captured) {
        if (move.color === 'w') {
          captured.black.push({
            type: move.captured,
            color: 'black'
          });
        } else {
          captured.white.push({
            type: move.captured,
            color: 'white'
          });
        }
      }
    });

    return captured;
  }
}
```

## 타입 정의

### 게임 상태 관련 타입
```typescript
// types/gameEngine.ts

export interface MoveResult {
  success: boolean;
  move?: Move;
  gameState?: GameState;
  error?: string;
}

export interface GameState {
  fen: string;
  pgn: string;
  turn: 'white' | 'black';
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

export interface GameStats {
  totalMoves: number;
  capturedPieces: CapturedPieces;
  gameTime: number;
  checksGiven: number;
  castles: number;
}

export interface CapturedPieces {
  white: ChessPiece[];
  black: ChessPiece[];
}

export interface ChessPiece {
  type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k';
  color: 'white' | 'black';
}
```

## 프론트엔드 게임 엔진 래퍼

### React 환경용 훅
```typescript
// hooks/useChessEngine.ts
import { useState, useCallback, useRef } from 'react';
import { ChessGameEngine } from '../services/ChessGameEngine';

export const useChessEngine = (initialFen?: string) => {
  const engineRef = useRef(new ChessGameEngine(initialFen));
  const [gameState, setGameState] = useState(() =>
    engineRef.current.getGameState()
  );

  const makeMove = useCallback((from: string, to: string, promotion?: string) => {
    const result = engineRef.current.makeMove(from, to, promotion);
    if (result.success && result.gameState) {
      setGameState(result.gameState);
    }
    return result;
  }, []);

  const undoMove = useCallback(() => {
    const undoneMove = engineRef.current.undoMove();
    if (undoneMove) {
      setGameState(engineRef.current.getGameState());
    }
    return undoneMove;
  }, []);

  const resetGame = useCallback(() => {
    engineRef.current.reset();
    setGameState(engineRef.current.getGameState());
  }, []);

  const loadGame = useCallback((fen: string) => {
    const success = engineRef.current.loadFromFen(fen);
    if (success) {
      setGameState(engineRef.current.getGameState());
    }
    return success;
  }, []);

  const getValidMoves = useCallback((square?: string) => {
    return engineRef.current.getValidMoves(square);
  }, []);

  const getGameStats = useCallback(() => {
    return engineRef.current.getGameStats();
  }, []);

  return {
    gameState,
    makeMove,
    undoMove,
    resetGame,
    loadGame,
    getValidMoves,
    getGameStats,
    engine: engineRef.current
  };
};
```

## 체스 규칙 검증

### 특별한 이동 처리
```typescript
// utils/chessRules.ts

export class ChessRuleValidator {
  private chess: Chess;

  constructor(chess: Chess) {
    this.chess = chess;
  }

  // 캐슬링 가능 여부 확인
  canCastle(side: 'king' | 'queen'): boolean {
    const color = this.chess.turn();
    const castlingRights = this.chess.getCastlingRights(color);

    if (side === 'king') {
      return castlingRights.k;
    } else {
      return castlingRights.q;
    }
  }

  // 앙파상 가능 여부 확인
  canEnPassant(from: Square, to: Square): boolean {
    const moves = this.chess.moves({ verbose: true });
    return moves.some(move =>
      move.from === from &&
      move.to === to &&
      move.flags.includes('e')
    );
  }

  // 승진 필요 여부 확인
  needsPromotion(from: Square, to: Square): boolean {
    const piece = this.chess.get(from);
    if (!piece || piece.type !== 'p') return false;

    const fromRank = parseInt(from[1]);
    const toRank = parseInt(to[1]);

    // 백 폰이 8랭크로, 흑 폰이 1랭크로 이동
    return (piece.color === 'w' && fromRank === 7 && toRank === 8) ||
           (piece.color === 'b' && fromRank === 2 && toRank === 1);
  }

  // 체크 상태에서 가능한 이동들만 필터링
  getMovesOutOfCheck(): Move[] {
    if (!this.chess.inCheck()) {
      return this.chess.moves({ verbose: true });
    }

    return this.chess.moves({ verbose: true }).filter(move => {
      // 임시로 이동해보고 여전히 체크인지 확인
      this.chess.move(move);
      const stillInCheck = this.chess.inCheck();
      this.chess.undo();
      return !stillInCheck;
    });
  }
}
```

## AI 엔진 통합 (선택사항)

### 간단한 AI 구현
```typescript
// services/ChessAI.ts

export class SimpleChessAI {
  private engine: ChessGameEngine;
  private difficulty: 'easy' | 'medium' | 'hard';

  constructor(engine: ChessGameEngine, difficulty: 'easy' | 'medium' | 'hard' = 'easy') {
    this.engine = engine;
    this.difficulty = difficulty;
  }

  // AI 이동 계산
  getBestMove(): Move | null {
    const moves = this.engine.getValidMovesVerbose();
    if (moves.length === 0) return null;

    switch (this.difficulty) {
      case 'easy':
        return this.getRandomMove(moves);
      case 'medium':
        return this.getBasicMove(moves);
      case 'hard':
        return this.getAdvancedMove(moves);
      default:
        return this.getRandomMove(moves);
    }
  }

  private getRandomMove(moves: Move[]): Move {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  private getBasicMove(moves: Move[]): Move {
    // 기본 전략: 상대 말 잡기 > 체크 > 랜덤
    const captureMoves = moves.filter(m => m.captured);
    if (captureMoves.length > 0) {
      return captureMoves[Math.floor(Math.random() * captureMoves.length)];
    }

    const checkMoves = moves.filter(m => m.san.includes('+'));
    if (checkMoves.length > 0) {
      return checkMoves[Math.floor(Math.random() * checkMoves.length)];
    }

    return this.getRandomMove(moves);
  }

  private getAdvancedMove(moves: Move[]): Move {
    // 고급 전략 (미니맥스 알고리즘 등 구현 가능)
    // 현재는 기본 전략과 동일
    return this.getBasicMove(moves);
  }
}
```

## 성능 최적화

### 게임 상태 캐싱
```typescript
// utils/gameCache.ts

export class GameStateCache {
  private cache = new Map<string, GameState>();
  private maxSize = 1000;

  set(fen: string, gameState: GameState): void {
    if (this.cache.size >= this.maxSize) {
      // 가장 오래된 항목 제거
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    this.cache.set(fen, gameState);
  }

  get(fen: string): GameState | undefined {
    return this.cache.get(fen);
  }

  clear(): void {
    this.cache.clear();
  }
}
```

이 게임 엔진 설계로 체스의 모든 규칙을 정확히 구현하고, 확장 가능한 아키텍처를 제공할 수 있습니다.