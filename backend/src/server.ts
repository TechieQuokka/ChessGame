// server.ts
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';

import gamesRouter from './routes/games';
import { setupSocketHandlers } from './socket/socketHandlers';
import {
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
} from './types/socket';

const app = express();
const server = createServer(app);

// Socket.io 설정
const io = new Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// 미들웨어
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 요청 로깅
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// 라우트
app.use('/api/games', gamesRouter);

// 헬스체크
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    version: process.env.npm_package_version || '1.0.0'
  });
});

// 루트 경로
app.get('/', (req, res) => {
  res.json({
    message: 'Chess Game Backend Server',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      games: '/api/games',
      socket: 'ws://localhost:3001'
    }
  });
});

// 404 핸들러
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    path: req.originalUrl
  });
});

// 에러 핸들러
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', error);
  res.status(500).json({
    success: false,
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Socket.io 핸들러 설정
setupSocketHandlers(io);

// 서버 시작
const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log('🚀 Chess Game Backend Server Started!');
  console.log(`📡 Server running on port ${PORT}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:3000'}`);
  console.log(`🔗 API Base: http://localhost:${PORT}/api`);
  console.log(`💓 Health Check: http://localhost:${PORT}/health`);
  console.log(`🔌 Socket.io: ws://localhost:${PORT}`);
  console.log('');
  console.log('Available endpoints:');
  console.log('  GET  /health            - Health check');
  console.log('  GET  /api/games         - List games');
  console.log('  POST /api/games         - Create game');
  console.log('  GET  /api/games/:id     - Get game');
  console.log('  POST /api/games/:id/moves - Make move');
  console.log('  DELETE /api/games/:id   - Resign/Delete game');
  console.log('');
});

// 종료 처리
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;