# 웹 체스 게임 아키텍처 설계

## 개요
단순한 웹 기반 체스 게임을 위한 아키텍처 설계입니다.

## 시스템 아키텍처

### 전체 구조
```
Frontend (React.js)
    ↕ HTTP/WebSocket
Backend (Node.js + Express)
    ↕
Database (JSON 파일 또는 SQLite)
```

## 기술 스택

### Frontend
- **React.js** + TypeScript
- **CSS Modules** 또는 Styled Components
- **Socket.io-client** (실시간 대전용)
- **Chess.js** (체스 로직 검증)

### Backend
- **Node.js** + Express.js
- **Socket.io** (실시간 통신)
- **Chess.js** (서버 체스 로직)
- **SQLite** 또는 JSON 파일 (간단한 데이터 저장)

### 배포
- **Frontend**: Vercel 또는 Netlify
- **Backend**: Railway 또는 Heroku (무료 티어)

## 핵심 기능

### 1단계 (MVP)
- [x] 체스보드 렌더링
- [x] 로컬 플레이 (같은 화면에서 번갈아 두기)
- [x] 기본 체스 규칙 적용
- [x] 승부 판정 (체크메이트, 스테일메이트)

### 2단계 (확장)
- [ ] 온라인 멀티플레이어
- [ ] 게임 히스토리 저장
- [ ] 간단한 AI 상대

## 프로젝트 구조

```
chess-game/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Board/
│   │   │   │   ├── ChessBoard.tsx
│   │   │   │   ├── Square.tsx
│   │   │   │   └── Piece.tsx
│   │   │   ├── Game/
│   │   │   │   ├── GameInfo.tsx
│   │   │   │   └── MoveHistory.tsx
│   │   │   └── UI/
│   │   │       └── Button.tsx
│   │   ├── hooks/
│   │   │   └── useChessGame.ts
│   │   ├── types/
│   │   │   └── chess.ts
│   │   └── utils/
│   │       └── chess-helpers.ts
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   ├── socket/
│   │   ├── models/
│   │   └── utils/
│   └── package.json
└── docs/
    └── architecture.md
```

## 데이터 모델 (간단 버전)

### Game
```typescript
interface Game {
  id: string;
  fen: string;           // 현재 보드 상태
  moves: string[];       // 이동 기록 (PGN 형식)
  status: 'playing' | 'white_wins' | 'black_wins' | 'draw';
  currentPlayer: 'white' | 'black';
  createdAt: string;
}
```

### Player (온라인 모드용)
```typescript
interface Player {
  id: string;
  name: string;
  color: 'white' | 'black';
  connected: boolean;
}
```

## API 엔드포인트 (간단 버전)

### REST API
```
GET  /api/games          # 게임 목록 조회
POST /api/games          # 새 게임 생성
GET  /api/games/:id      # 특정 게임 조회
POST /api/games/:id/move # 말 이동
```

### WebSocket 이벤트
```
클라이언트 → 서버:
- 'join-game'     # 게임 참가
- 'make-move'     # 말 이동
- 'disconnect'    # 연결 종료

서버 → 클라이언트:
- 'game-state'    # 게임 상태 업데이트
- 'move-made'     # 상대방 이동 알림
- 'game-over'     # 게임 종료
- 'player-joined' # 플레이어 입장
```

## 개발 우선순위

1. **로컬 체스 게임** (오프라인)
   - 체스보드 UI 구현
   - 말 이동 로직
   - 승부 판정

2. **온라인 멀티플레이어**
   - Socket.io 연결
   - 실시간 게임 상태 동기화
   - 플레이어 매칭

3. **추가 기능**
   - 게임 저장/불러오기
   - 이동 기록 표시
   - 간단한 스타일링

## 배포 전략

### 개발 환경
```bash
# Frontend
cd frontend && npm run dev

# Backend
cd backend && npm run dev
```

### 프로덕션 배포
- Frontend: Vercel에 자동 배포
- Backend: Railway에 배포
- 데이터: SQLite 파일 또는 Railway PostgreSQL (무료)

## 다음 단계
1. 프로젝트 초기 설정
2. 체스보드 UI 구현
3. 기본 게임 로직 구현
4. 온라인 기능 추가