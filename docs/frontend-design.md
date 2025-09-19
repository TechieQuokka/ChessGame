# Frontend 컴포넌트 설계

## 컴포넌트 아키텍처

### 1. 메인 게임 컴포넌트
```typescript
// App.tsx - 최상위 컴포넌트
interface AppProps {}

// ChessGame.tsx - 게임 메인 컨테이너
interface ChessGameProps {
  gameMode: 'local' | 'online';
}
```

### 2. 체스보드 컴포넌트들

#### ChessBoard.tsx
```typescript
interface ChessBoardProps {
  position: string;          // FEN 형식
  onMove: (move: Move) => void;
  orientation: 'white' | 'black';
  highlightSquares?: string[];
  lastMove?: Move;
}
```

#### Square.tsx
```typescript
interface SquareProps {
  coordinate: string;        // 'a1', 'e4' 등
  piece?: ChessPiece;
  isHighlighted?: boolean;
  isLastMove?: boolean;
  onClick: (coordinate: string) => void;
}
```

#### Piece.tsx
```typescript
interface PieceProps {
  type: PieceType;          // 'pawn', 'rook', 'knight', etc.
  color: PieceColor;        // 'white', 'black'
  isDragging?: boolean;
}
```

### 3. 게임 정보 컴포넌트들

#### GameInfo.tsx
```typescript
interface GameInfoProps {
  currentPlayer: 'white' | 'black';
  gameStatus: GameStatus;
  capturedPieces: {
    white: ChessPiece[];
    black: ChessPiece[];
  };
}
```

#### MoveHistory.tsx
```typescript
interface MoveHistoryProps {
  moves: Move[];
  currentMoveIndex: number;
  onMoveClick: (moveIndex: number) => void;
}
```

#### GameControls.tsx
```typescript
interface GameControlsProps {
  onNewGame: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}
```

## 상태 관리

### 게임 상태 (useState 사용)
```typescript
interface GameState {
  // 체스 게임 상태
  chess: Chess;               // chess.js 인스턴스
  gameHistory: string[];      // FEN 히스토리
  currentMoveIndex: number;

  // UI 상태
  selectedSquare: string | null;
  validMoves: string[];
  lastMove: Move | null;

  // 게임 정보
  gameStatus: 'playing' | 'checkmate' | 'draw' | 'resigned';
  currentPlayer: 'white' | 'black';

  // 온라인 모드용
  isOnline: boolean;
  playerId?: string;
  playerColor?: 'white' | 'black';
}
```

### 커스텀 훅: useChessGame
```typescript
const useChessGame = (gameMode: 'local' | 'online') => {
  const [gameState, setGameState] = useState<GameState>(initialState);

  const makeMove = (from: string, to: string) => {
    // 이동 로직
  };

  const selectSquare = (square: string) => {
    // 말 선택 로직
  };

  const newGame = () => {
    // 새 게임 시작
  };

  return {
    gameState,
    makeMove,
    selectSquare,
    newGame,
    // ... 기타 메서드들
  };
};
```

## 타입 정의

### 기본 타입들
```typescript
// types/chess.ts
export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';
export type PieceColor = 'white' | 'black';
export type GameStatus = 'playing' | 'check' | 'checkmate' | 'stalemate' | 'draw';

export interface ChessPiece {
  type: PieceType;
  color: PieceColor;
}

export interface Move {
  from: string;
  to: string;
  piece: ChessPiece;
  captured?: ChessPiece;
  promotion?: PieceType;
  san: string;           // Standard Algebraic Notation
}

export interface Position {
  file: number;          // 0-7 (a-h)
  rank: number;          // 0-7 (1-8)
}
```

## 스타일링 구조

### CSS 모듈 구조
```
src/styles/
├── globals.css
├── components/
│   ├── ChessBoard.module.css
│   ├── Square.module.css
│   ├── Piece.module.css
│   └── GameInfo.module.css
└── themes/
    ├── classic.css
    └── modern.css
```

### 체스보드 스타일 예시
```css
/* ChessBoard.module.css */
.chessboard {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  grid-template-rows: repeat(8, 1fr);
  width: 480px;
  height: 480px;
  border: 2px solid #8B4513;
}

.square {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.lightSquare {
  background-color: #F0D9B5;
}

.darkSquare {
  background-color: #B58863;
}

.highlighted {
  background-color: #FFFF99 !important;
}

.lastMove {
  background-color: #FFE135 !important;
}
```

## 컴포넌트 파일 구조
```
src/
├── components/
│   ├── Board/
│   │   ├── index.ts           # export 관리
│   │   ├── ChessBoard.tsx
│   │   ├── Square.tsx
│   │   ├── Piece.tsx
│   │   └── PieceImages.tsx    # 말 이미지 관리
│   ├── Game/
│   │   ├── index.ts
│   │   ├── ChessGame.tsx
│   │   ├── GameInfo.tsx
│   │   ├── MoveHistory.tsx
│   │   └── GameControls.tsx
│   └── UI/
│       ├── Button.tsx
│       ├── Modal.tsx
│       └── Loading.tsx
├── hooks/
│   ├── useChessGame.ts
│   ├── useSocket.ts           # 온라인 모드용
│   └── useLocalStorage.ts     # 게임 저장용
├── services/
│   ├── chessEngine.ts         # 체스 로직 래퍼
│   └── socketService.ts       # Socket.io 서비스
├── utils/
│   ├── chessHelpers.ts        # 체스 관련 유틸
│   ├── constants.ts           # 상수들
│   └── validation.ts          # 입력 검증
└── types/
    ├── chess.ts
    ├── game.ts
    └── api.ts
```

## 주요 기능 플로우

### 1. 로컬 게임 플로우
1. 사용자가 말을 클릭 → `selectSquare` 호출
2. 유효한 이동 표시 → `validMoves` 업데이트
3. 목표 칸 클릭 → `makeMove` 호출
4. Chess.js로 이동 검증 → 성공시 상태 업데이트
5. 게임 종료 조건 확인 → 필요시 게임 종료

### 2. 온라인 게임 플로우
1. 로컬 이동 실행
2. 서버에 이동 전송
3. 서버 검증 후 응답
4. 상대방에게 이동 브로드캐스트
5. 클라이언트들 상태 동기화