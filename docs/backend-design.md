# Backend API 및 데이터 모델 설계

## 서버 아키텍처

### 기본 구조
```
backend/
├── src/
│   ├── server.ts              # Express 서버 시작점
│   ├── routes/
│   │   ├── games.ts           # 게임 관련 API
│   │   └── health.ts          # 헬스체크
│   ├── socket/
│   │   ├── socketHandlers.ts  # Socket.io 이벤트 핸들러
│   │   └── gameRoom.ts        # 게임 룸 관리
│   ├── models/
│   │   ├── Game.ts            # 게임 데이터 모델
│   │   └── Player.ts          # 플레이어 모델
│   ├── services/
│   │   ├── gameService.ts     # 게임 비즈니스 로직
│   │   └── chessEngine.ts     # 체스 엔진 래퍼
│   ├── utils/
│   │   ├── database.ts        # 간단한 데이터 저장
│   │   └── validators.ts      # 입력 검증
│   └── types/
│       ├── game.ts           # 게임 타입 정의
│       └── socket.ts         # Socket 이벤트 타입
├── data/                     # 데이터 저장 폴더
│   └── games.json           # JSON 파일 데이터베이스
└── package.json
```

## 데이터 모델

### Game 모델
```typescript
// models/Game.ts
export interface Game {
  id: string;
  whitePlayerId?: string;       // 온라인 모드용
  blackPlayerId?: string;       // 온라인 모드용
  fen: string;                  // 현재 보드 상태 (FEN 형식)
  pgn: string;                  // 기보 (PGN 형식)
  moves: MoveRecord[];          // 이동 기록
  status: GameStatus;
  currentPlayer: 'white' | 'black';
  gameMode: 'local' | 'online';
  createdAt: string;
  updatedAt: string;
  endedAt?: string;
  winner?: 'white' | 'black' | 'draw';
}

export interface MoveRecord {
  moveNumber: number;
  white?: string;               // 백의 이동 (SAN 형식)
  black?: string;               // 흑의 이동 (SAN 형식)
  fen: string;                  // 이동 후 FEN
  timestamp: string;
}

export type GameStatus =
  | 'waiting'                   // 상대방 대기중
  | 'playing'                   // 게임 진행중
  | 'checkmate'                 // 체크메이트
  | 'stalemate'                 // 스테일메이트
  | 'draw'                      // 무승부
  | 'resigned'                  // 기권
  | 'timeout';                  // 시간 초과
```

### Player 모델 (온라인 모드용)
```typescript
// models/Player.ts
export interface Player {
  id: string;
  socketId: string;
  name?: string;
  color?: 'white' | 'black';
  gameId?: string;
  connected: boolean;
  joinedAt: string;
}
```

## REST API 엔드포인트

### 게임 관련 API
```typescript
// routes/games.ts

// GET /api/games
// 게임 목록 조회 (최근 10개)
interface GetGamesResponse {
  games: Game[];
  total: number;
}

// POST /api/games
// 새 게임 생성
interface CreateGameRequest {
  gameMode: 'local' | 'online';
}
interface CreateGameResponse {
  game: Game;
}

// GET /api/games/:id
// 특정 게임 조회
interface GetGameResponse {
  game: Game;
}

// POST /api/games/:id/moves
// 말 이동
interface MakeMoveRequest {
  from: string;                 // 'e2'
  to: string;                   // 'e4'
  promotion?: 'q' | 'r' | 'b' | 'n';
}
interface MakeMoveResponse {
  success: boolean;
  game: Game;
  error?: string;
}

// DELETE /api/games/:id
// 게임 삭제/기권
interface ResignGameResponse {
  success: boolean;
  game: Game;
}
```

## WebSocket 이벤트

### 클라이언트 → 서버 이벤트
```typescript
// types/socket.ts
export interface ClientToServerEvents {
  'join-game': (data: JoinGameData) => void;
  'create-game': (data: CreateGameData) => void;
  'make-move': (data: MakeMoveData) => void;
  'resign': (gameId: string) => void;
  'offer-draw': (gameId: string) => void;
  'accept-draw': (gameId: string) => void;
  'decline-draw': (gameId: string) => void;
}

interface JoinGameData {
  gameId: string;
  playerName?: string;
}

interface CreateGameData {
  playerName?: string;
}

interface MakeMoveData {
  gameId: string;
  from: string;
  to: string;
  promotion?: string;
}
```

### 서버 → 클라이언트 이벤트
```typescript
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

interface GameJoinedData {
  game: Game;
  yourColor: 'white' | 'black';
  opponent?: Player;
}

interface MoveMadeData {
  game: Game;
  move: {
    from: string;
    to: string;
    san: string;
  };
  byPlayer: 'white' | 'black';
}
```

## 서비스 레이어

### GameService
```typescript
// services/gameService.ts
export class GameService {
  private games: Map<string, Game> = new Map();
  private players: Map<string, Player> = new Map();

  // 게임 생성
  createGame(gameMode: 'local' | 'online'): Game {
    // 게임 초기화 로직
  }

  // 게임 조회
  getGame(gameId: string): Game | null {
    // 게임 찾기 로직
  }

  // 말 이동
  makeMove(gameId: string, from: string, to: string, promotion?: string): MoveResult {
    // 이동 검증 및 실행 로직
  }

  // 플레이어 참가
  joinGame(gameId: string, playerId: string): JoinResult {
    // 게임 참가 로직
  }

  // 게임 기권
  resignGame(gameId: string, playerId: string): Game {
    // 기권 처리 로직
  }

  // 무승부 제안
  offerDraw(gameId: string, playerId: string): boolean {
    // 무승부 제안 로직
  }
}
```

### ChessEngine 래퍼
```typescript
// services/chessEngine.ts
import { Chess } from 'chess.js';

export class ChessEngine {
  private chess: Chess;

  constructor(fen?: string) {
    this.chess = new Chess(fen);
  }

  // 이동 실행
  makeMove(from: string, to: string, promotion?: string): MoveResult {
    try {
      const move = this.chess.move({
        from,
        to,
        promotion
      });

      return {
        success: true,
        move,
        fen: this.chess.fen(),
        pgn: this.chess.pgn(),
        isCheck: this.chess.inCheck(),
        isCheckmate: this.chess.isCheckmate(),
        isStalemate: this.chess.isStalemate(),
        isDraw: this.chess.isDraw()
      };
    } catch (error) {
      return {
        success: false,
        error: error.message
      };
    }
  }

  // 유효한 이동 목록
  getValidMoves(square?: string): string[] {
    return this.chess.moves({
      square,
      verbose: false
    });
  }

  // 게임 상태 확인
  getGameStatus(): GameStatus {
    if (this.chess.isCheckmate()) return 'checkmate';
    if (this.chess.isStalemate()) return 'stalemate';
    if (this.chess.isDraw()) return 'draw';
    return 'playing';
  }
}
```

## 데이터 저장 (간단한 JSON 파일 방식)

### Database 유틸리티
```typescript
// utils/database.ts
import fs from 'fs/promises';
import path from 'path';

export class JsonDatabase {
  private dataDir = path.join(__dirname, '../../data');

  // 게임 저장
  async saveGame(game: Game): Promise<void> {
    const filePath = path.join(this.dataDir, 'games.json');
    let games: Game[] = [];

    try {
      const data = await fs.readFile(filePath, 'utf-8');
      games = JSON.parse(data);
    } catch (error) {
      // 파일이 없으면 빈 배열로 시작
    }

    const index = games.findIndex(g => g.id === game.id);
    if (index >= 0) {
      games[index] = game;
    } else {
      games.push(game);
    }

    // 최근 100개 게임만 유지
    if (games.length > 100) {
      games = games.slice(-100);
    }

    await fs.writeFile(filePath, JSON.stringify(games, null, 2));
  }

  // 게임 조회
  async getGame(gameId: string): Promise<Game | null> {
    const filePath = path.join(this.dataDir, 'games.json');

    try {
      const data = await fs.readFile(filePath, 'utf-8');
      const games: Game[] = JSON.parse(data);
      return games.find(g => g.id === gameId) || null;
    } catch (error) {
      return null;
    }
  }

  // 게임 목록 조회
  async getGames(limit = 10): Promise<Game[]> {
    const filePath = path.join(this.dataDir, 'games.json');

    try {
      const data = await fs.readFile(filePath, 'utf-8');
      const games: Game[] = JSON.parse(data);
      return games.slice(-limit).reverse(); // 최신순
    } catch (error) {
      return [];
    }
  }
}
```

## Express 서버 설정

### 메인 서버 파일
```typescript
// server.ts
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';

import gamesRouter from './routes/games';
import { setupSocketHandlers } from './socket/socketHandlers';

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// 미들웨어
app.use(cors());
app.use(express.json());

// 라우트
app.use('/api/games', gamesRouter);
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Socket.io 설정
setupSocketHandlers(io);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`체스 게임 서버가 포트 ${PORT}에서 실행중입니다`);
});
```

## 에러 처리

### 공통 에러 응답 형식
```typescript
interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}

// 에러 코드 정의
export const ERROR_CODES = {
  GAME_NOT_FOUND: 'GAME_NOT_FOUND',
  INVALID_MOVE: 'INVALID_MOVE',
  GAME_FULL: 'GAME_FULL',
  NOT_YOUR_TURN: 'NOT_YOUR_TURN',
  GAME_ENDED: 'GAME_ENDED'
} as const;
```