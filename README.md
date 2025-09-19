# 웹 체스 게임

React와 Node.js로 구현한 풀스택 체스 게임입니다. 로컬 플레이와 온라인 실시간 멀티플레이어를 지원합니다.

## 📸 게임 화면

![체스 게임 스크린샷](./images/chess-game-screenshot.png)

*캐슬링이 성공적으로 완료된 체스 게임 화면*

## 🎯 주요 기능

- ✅ **완전한 체스 규칙**: 모든 표준 체스 규칙 지원 (캐슬링, 앙파상, 승진 등)
- ✅ **로컬 게임**: 같은 화면에서 번갈아 플레이
- ✅ **온라인 멀티플레이어**: Socket.io를 이용한 실시간 대전
- ✅ **게임 기록**: 이동 히스토리 및 PGN 형식 지원
- ✅ **반응형 UI**: 모바일 및 데스크톱 최적화
- ✅ **직관적인 인터페이스**: 드래그 앤 드롭 및 클릭 이동

## 🛠 기술 스택

### Frontend
- **React.js** (TypeScript)
- **Chess.js** - 체스 로직 라이브러리
- **Socket.io-client** - 실시간 통신
- **CSS Modules** - 스타일링

### Backend
- **Node.js** + **Express.js**
- **Socket.io** - WebSocket 통신
- **Chess.js** - 서버 체스 검증
- **TypeScript** - 타입 안정성

## 🚀 빠른 시작

### 사전 요구사항
- Node.js (v18 이상)
- npm 또는 yarn

### 1. 저장소 클론
```bash
git clone <repository-url>
cd ChessGame
```

### 2. 의존성 설치
```bash
# 루트에서 모든 의존성 설치
npm run install:all

# 또는 개별 설치
cd backend && npm install
cd ../frontend && npm install
```

### 3. 개발 서버 실행

#### 동시 실행 (권장)
```bash
npm run dev
```

#### 개별 실행
```bash
# 백엔드 (터미널 1)
cd backend && npm run dev

# 프론트엔드 (터미널 2)
cd frontend && npm start
```

### 4. 브라우저에서 확인
- **프론트엔드**: http://localhost:3000
- **백엔드 API**: http://localhost:3001
- **헬스체크**: http://localhost:3001/health

## 📁 프로젝트 구조

```
ChessGame/
├── docs/                    # 아키텍처 문서
│   ├── README.md
│   ├── architecture.md
│   ├── frontend-design.md
│   ├── backend-design.md
│   ├── game-engine.md
│   └── deployment.md
├── frontend/               # React 클라이언트
│   ├── src/
│   │   ├── components/     # React 컴포넌트
│   │   │   ├── Board/      # 체스보드 관련
│   │   │   └── Game/       # 게임 정보/컨트롤
│   │   ├── hooks/          # 커스텀 훅
│   │   ├── types/          # TypeScript 타입
│   │   └── utils/          # 유틸리티 함수
│   └── package.json
├── backend/                # Node.js 서버
│   ├── src/
│   │   ├── routes/         # API 라우트
│   │   ├── socket/         # Socket.io 핸들러
│   │   ├── services/       # 비즈니스 로직
│   │   ├── models/         # 데이터 모델
│   │   ├── utils/          # 유틸리티
│   │   └── types/          # TypeScript 타입
│   ├── data/              # JSON 데이터 저장
│   └── package.json
└── package.json           # 루트 스크립트
```

## 🎮 게임 플레이 방법

### 로컬 게임
1. 앱이 자동으로 로컬 게임으로 시작됩니다
2. 말을 클릭하여 선택
3. 녹색으로 표시된 가능한 이동 위치를 클릭
4. 백과 흑이 번갈아 가며 플레이

### 온라인 게임 (추후 추가 예정)
1. "온라인 게임" 모드 선택
2. 게임 생성 또는 기존 게임 참가
3. 상대방과 실시간 대전

### 게임 컨트롤
- **새 게임**: 게임을 처음부터 시작
- **되돌리기**: 마지막 이동 취소
- **기권**: 게임 포기 (온라인 모드)

## 🔧 개발

### 빌드
```bash
# 프론트엔드 빌드
cd frontend && npm run build

# 백엔드 빌드
cd backend && npm run build

# 전체 빌드
npm run build
```

### 테스트
```bash
# 프론트엔드 테스트
cd frontend && npm test

# 백엔드 테스트
cd backend && npm test
```

## 📡 API 엔드포인트

### REST API
- `GET /health` - 서버 상태 확인
- `GET /api/games` - 게임 목록 조회
- `POST /api/games` - 새 게임 생성
- `GET /api/games/:id` - 특정 게임 조회
- `POST /api/games/:id/moves` - 말 이동
- `DELETE /api/games/:id` - 게임 기권/삭제

### WebSocket 이벤트
#### 클라이언트 → 서버
- `create-game` - 게임 생성
- `join-game` - 게임 참가
- `make-move` - 말 이동
- `resign` - 기권

#### 서버 → 클라이언트
- `game-created` - 게임 생성 완료
- `game-joined` - 게임 참가 완료
- `move-made` - 상대방 이동 알림
- `game-over` - 게임 종료

## 🐛 문제 해결

### 일반적인 문제

#### 포트 충돌
```bash
# 포트 3000, 3001이 사용 중인 경우
lsof -ti:3000 | xargs kill -9
lsof -ti:3001 | xargs kill -9
```

#### 의존성 문제
```bash
# node_modules 재설치
rm -rf node_modules package-lock.json
npm install
```

#### 타입 에러
```bash
# TypeScript 컴파일 확인
cd backend && npm run build
cd frontend && npm run build
```

## 📈 향후 계획

- [ ] 온라인 멀티플레이어 UI 완성
- [ ] 게임 저장/불러오기 기능
- [ ] 플레이어 등급 시스템
- [ ] 게임 분석 도구
- [ ] AI 상대 추가
- [ ] 다양한 체스 변형 지원

## 🤝 기여

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 라이센스

MIT License - 자세한 내용은 [LICENSE](LICENSE) 파일을 참조하세요.

## 📞 지원

문제가 있거나 질문이 있으시면 이슈를 생성해 주세요.

---

**즐거운 체스 게임 되세요! ♟️**