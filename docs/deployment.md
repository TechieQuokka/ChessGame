# 배포 및 개발 환경 설정

## 개발 환경 설정

### 로컬 개발 환경
```bash
# 프로젝트 구조 생성
mkdir chess-game
cd chess-game
mkdir frontend backend docs

# Frontend 설정
cd frontend
npx create-react-app . --template typescript
npm install chess.js socket.io-client
npm install @types/chess.js

# Backend 설정
cd ../backend
npm init -y
npm install express socket.io chess.js cors
npm install -D @types/node @types/express @types/socket.io typescript ts-node nodemon
```

### package.json 스크립트 설정

#### Frontend (frontend/package.json)
```json
{
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject",
    "dev": "BROWSER=none react-scripts start"
  },
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "chess.js": "^1.0.0-beta.6",
    "socket.io-client": "^4.7.0"
  }
}
```

#### Backend (backend/package.json)
```json
{
  "scripts": {
    "start": "node dist/server.js",
    "dev": "nodemon src/server.ts",
    "build": "tsc",
    "test": "echo \"No tests yet\"",
    "clean": "rm -rf dist"
  },
  "dependencies": {
    "express": "^4.18.0",
    "socket.io": "^4.7.0",
    "chess.js": "^1.0.0-beta.6",
    "cors": "^2.8.5"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/express": "^4.17.0",
    "@types/cors": "^2.8.0",
    "typescript": "^5.0.0",
    "ts-node": "^10.9.0",
    "nodemon": "^3.0.0"
  }
}
```

### TypeScript 설정

#### Frontend (frontend/tsconfig.json)
```json
{
  "compilerOptions": {
    "target": "es5",
    "lib": [
      "dom",
      "dom.iterable",
      "es6"
    ],
    "allowJs": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noFallthroughCasesInSwitch": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": [
    "src"
  ]
}
```

#### Backend (backend/tsconfig.json)
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

## 프로덕션 배포

### Frontend 배포 (Vercel)

#### vercel.json 설정
```json
{
  "name": "chess-game-frontend",
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "build"
      }
    }
  ],
  "routes": [
    {
      "src": "/static/(.*)",
      "headers": {
        "cache-control": "s-maxage=31536000,immutable"
      }
    },
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "env": {
    "REACT_APP_API_URL": "https://your-backend-url.railway.app",
    "REACT_APP_SOCKET_URL": "https://your-backend-url.railway.app"
  }
}
```

#### 환경 변수 설정 (.env.production)
```env
REACT_APP_API_URL=https://your-backend-url.railway.app
REACT_APP_SOCKET_URL=https://your-backend-url.railway.app
```

### Backend 배포 (Railway)

#### railway.toml 설정
```toml
[build]
builder = "NIXPACKS"

[deploy]
healthcheckPath = "/health"
healthcheckTimeout = 300
restartPolicyType = "ON_FAILURE"
restartPolicyMaxRetries = 10

[env]
NODE_ENV = "production"
PORT = "3001"
FRONTEND_URL = "https://your-frontend-url.vercel.app"
```

#### Dockerfile (선택사항 - 더 세밀한 제어용)
```dockerfile
# Backend Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci --only=production

# Copy source code
COPY . .

# Build TypeScript
RUN npm run build

# Create data directory
RUN mkdir -p data

EXPOSE 3001

CMD ["npm", "start"]
```

## 환경별 설정

### 개발 환경 (.env.development)
```env
# Frontend
REACT_APP_API_URL=http://localhost:3001
REACT_APP_SOCKET_URL=http://localhost:3001

# Backend
PORT=3001
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

### 프로덕션 환경 (.env.production)
```env
# Backend
PORT=3001
FRONTEND_URL=https://your-chess-game.vercel.app
NODE_ENV=production
```

## 배포 자동화

### GitHub Actions 워크플로우

#### .github/workflows/deploy.yml
```yaml
name: Deploy Chess Game

on:
  push:
    branches: [ main ]

jobs:
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3

    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'

    - name: Install and Build Frontend
      run: |
        cd frontend
        npm ci
        npm run build

    - name: Deploy to Vercel
      uses: vercel/action@v1
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
        vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
        working-directory: ./frontend

  deploy-backend:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3

    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'

    - name: Install and Build Backend
      run: |
        cd backend
        npm ci
        npm run build

    - name: Deploy to Railway
      run: |
        npm install -g @railway/cli
        railway deploy
      env:
        RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

## 로컬 개발 시작하기

### 전체 개발 환경 실행 스크립트

#### start-dev.sh (Linux/Mac)
```bash
#!/bin/bash

# Backend 시작
echo "Starting backend..."
cd backend
npm run dev &
BACKEND_PID=$!

# Frontend 시작
echo "Starting frontend..."
cd ../frontend
npm start &
FRONTEND_PID=$!

# 종료 시 프로세스 정리
cleanup() {
    echo "Stopping services..."
    kill $BACKEND_PID $FRONTEND_PID
    exit
}

trap cleanup INT

echo "Development servers started!"
echo "Frontend: http://localhost:3000"
echo "Backend: http://localhost:3001"
echo "Press Ctrl+C to stop all services"

wait
```

#### start-dev.bat (Windows)
```batch
@echo off
echo Starting Chess Game development servers...

start cmd /k "cd backend && npm run dev"
start cmd /k "cd frontend && npm start"

echo Frontend: http://localhost:3000
echo Backend: http://localhost:3001
echo Close command windows to stop services
```

## 데이터 관리

### 데이터 백업 (프로덕션용)
```bash
# backend/scripts/backup-data.sh
#!/bin/bash

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="backups"

mkdir -p $BACKUP_DIR

# JSON 데이터 백업
cp data/games.json $BACKUP_DIR/games_$DATE.json

echo "Data backed up to $BACKUP_DIR/games_$DATE.json"
```

### 데이터 복구
```bash
# backend/scripts/restore-data.sh
#!/bin/bash

if [ -z "$1" ]; then
    echo "Usage: ./restore-data.sh <backup-file>"
    exit 1
fi

cp $1 data/games.json
echo "Data restored from $1"
```

## 모니터링 및 로깅

### 간단한 로깅 설정
```typescript
// backend/src/utils/logger.ts
export class Logger {
  static info(message: string, data?: any) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] INFO: ${message}`, data || '');
  }

  static error(message: string, error?: any) {
    const timestamp = new Date().toISOString();
    console.error(`[${timestamp}] ERROR: ${message}`, error || '');
  }

  static warn(message: string, data?: any) {
    const timestamp = new Date().toISOString();
    console.warn(`[${timestamp}] WARN: ${message}`, data || '');
  }
}
```

## 배포 체크리스트

### 배포 전 확인사항
- [ ] 모든 테스트 통과
- [ ] 환경 변수 설정 완료
- [ ] CORS 설정 확인
- [ ] API 엔드포인트 동작 확인
- [ ] Socket.io 연결 테스트
- [ ] 프로덕션 빌드 성공 확인

### 배포 후 확인사항
- [ ] 프론트엔드 접속 가능
- [ ] 백엔드 헬스체크 통과
- [ ] 로컬 게임 동작 확인
- [ ] 온라인 게임 동작 확인 (2개 브라우저)
- [ ] 게임 저장/불러오기 확인

## 비용 최적화

### 무료 티어 활용
- **Vercel**: 개인용 무료 (100GB 대역폭)
- **Railway**: $5/월 (시작 크레딧 제공)
- **Alternative**: Netlify (프론트엔드) + Render (백엔드) 무료 티어

### 트래픽 절약
- 정적 에셋 캐싱
- 게임 상태 압축 전송
- 불필요한 Socket 이벤트 최소화

이 배포 계획으로 개발부터 프로덕션까지 원활하게 진행할 수 있습니다.