# 웹 체스 게임 아키텍처 문서

웹 기반 체스 게임의 전체 시스템 아키텍처 설계 문서입니다.

## 📋 문서 목록

### 1. [전체 아키텍처](./architecture.md)
- 시스템 개요 및 기술 스택
- 프로젝트 구조
- 개발 우선순위
- 다음 단계 계획

### 2. [프론트엔드 설계](./frontend-design.md)
- React 컴포넌트 아키텍처
- 상태 관리 (useState/커스텀 훅)
- TypeScript 타입 정의
- 스타일링 구조

### 3. [백엔드 설계](./backend-design.md)
- Express.js 서버 구조
- REST API 엔드포인트
- Socket.io 실시간 통신
- JSON 파일 데이터베이스

### 4. [게임 엔진](./game-engine.md)
- Chess.js 라이브러리 활용
- 게임 로직 및 규칙 검증
- AI 엔진 통합 (선택사항)
- 성능 최적화

### 5. [배포 및 환경설정](./deployment.md)
- 로컬 개발 환경 설정
- Vercel + Railway 배포
- 환경 변수 관리
- CI/CD 자동화

## 🚀 빠른 시작

### 개발 환경 설정
```bash
# 프로젝트 폴더 생성
mkdir chess-game && cd chess-game

# 프론트엔드 설정
npx create-react-app frontend --template typescript
cd frontend && npm install chess.js socket.io-client

# 백엔드 설정
cd ../backend && npm init -y
npm install express socket.io chess.js cors
npm install -D typescript @types/node @types/express ts-node nodemon

# 개발 서버 실행
npm run dev  # 백엔드
npm start    # 프론트엔드
```

### 주요 기능
- ✅ 로컬 체스 게임 (오프라인)
- ✅ 온라인 멀티플레이어
- ✅ 실시간 게임 상태 동기화
- ✅ 게임 히스토리 저장
- ✅ 모든 체스 규칙 구현

## 🛠 기술 스택

### Frontend
- React.js + TypeScript
- Chess.js (체스 로직)
- Socket.io-client (실시간 통신)
- CSS Modules (스타일링)

### Backend
- Node.js + Express.js
- Socket.io (WebSocket)
- Chess.js (서버 검증)
- JSON 파일 (데이터 저장)

### 배포
- Frontend: Vercel
- Backend: Railway
- 데이터: JSON 파일 / SQLite

## 📁 프로젝트 구조
```
chess-game/
├── docs/                    # 아키텍처 문서
├── frontend/               # React 앱
│   ├── src/
│   │   ├── components/     # UI 컴포넌트
│   │   ├── hooks/          # 커스텀 훅
│   │   ├── services/       # API/Socket 서비스
│   │   └── types/          # TypeScript 타입
└── backend/                # Node.js 서버
    ├── src/
    │   ├── routes/         # API 라우트
    │   ├── socket/         # Socket.io 핸들러
    │   ├── models/         # 데이터 모델
    │   └── services/       # 비즈니스 로직
    └── data/               # JSON 데이터 파일
```

## 🎯 구현 단계

### 1단계: MVP (기본 체스 게임)
- [x] 체스보드 UI 구현
- [x] 말 이동 로직
- [x] 승부 판정
- [x] 로컬 플레이 (같은 화면)

### 2단계: 온라인 기능
- [ ] Socket.io 실시간 통신
- [ ] 플레이어 매칭
- [ ] 게임 상태 동기화

### 3단계: 확장 기능
- [ ] 게임 저장/불러오기
- [ ] 이동 기록 표시
- [ ] 간단한 AI 상대

## 📖 사용법

각 문서를 순서대로 읽어보시면 전체 시스템을 이해할 수 있습니다:

1. **architecture.md**: 전체적인 시스템 구조 파악
2. **frontend-design.md**: React 컴포넌트 설계 이해
3. **backend-design.md**: API 및 서버 구조 학습
4. **game-engine.md**: 체스 로직 구현 방법
5. **deployment.md**: 배포 및 운영 가이드

---

💡 **팁**: 모든 설계는 단순함을 목표로 하였습니다. 보안이나 복잡한 인증은 제외하고 핵심 기능에 집중했습니다.