// socket/socketHandlers.ts
import { Server, Socket } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import {
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
} from '../types/socket';
import { GameService } from '../services/GameService';
import { Player } from '../types/game';

const gameService = new GameService();

export function setupSocketHandlers(
  io: Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>
) {
  io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);

    // 플레이어 생성
    const playerId = uuidv4();
    const player: Player = {
      id: playerId,
      socketId: socket.id,
      connected: true,
      joinedAt: new Date().toISOString()
    };

    gameService.addPlayer(player);
    socket.data.playerId = playerId;

    console.log(`Player created: ${playerId}`);

    // 게임 생성
    socket.on('create-game', async (data) => {
      try {
        const game = await gameService.createGame('online', playerId);

        // 플레이어 정보 업데이트
        player.gameId = game.id;
        player.color = 'w'; // 게임 생성자는 백
        player.name = data.playerName;

        socket.data.gameId = game.id;
        socket.join(game.id);

        socket.emit('game-created', {
          game,
          yourColor: 'w'
        });

        console.log(`Game created: ${game.id} by player: ${playerId}`);
      } catch (error) {
        socket.emit('error', 'Failed to create game');
        console.error('Error creating game:', error);
      }
    });

    // 게임 참가
    socket.on('join-game', (data) => {
      try {
        const result = gameService.joinGame(data.gameId, playerId);

        if (result.success && result.game && result.yourColor) {
          // 플레이어 정보 업데이트
          player.gameId = data.gameId;
          player.color = result.yourColor;
          player.name = data.playerName;

          socket.data.gameId = data.gameId;
          socket.join(data.gameId);

          socket.emit('game-joined', {
            game: result.game,
            yourColor: result.yourColor,
            opponent: result.opponent
          });

          // 상대방에게 플레이어 참가 알림
          socket.to(data.gameId).emit('player-joined', {
            player,
            game: result.game
          });

          console.log(`Player ${playerId} joined game: ${data.gameId}`);
        } else {
          socket.emit('error', result.error || 'Failed to join game');
        }
      } catch (error) {
        socket.emit('error', 'Failed to join game');
        console.error('Error joining game:', error);
      }
    });

    // 말 이동
    socket.on('make-move', async (data) => {
      try {
        const result = await gameService.makeMove(
          data.gameId,
          data.from,
          data.to,
          data.promotion
        );

        if (result.success && result.move && result.game) {
          // 같은 게임의 모든 플레이어에게 이동 알림
          io.to(data.gameId).emit('move-made', {
            game: result.game,
            move: result.move,
            byPlayer: result.game.currentPlayer === 'w' ? 'b' : 'w' // 이전 플레이어
          });

          // 게임이 끝났으면 게임 종료 알림
          if (result.game.status !== 'playing') {
            io.to(data.gameId).emit('game-over', {
              game: result.game,
              winner: result.game.winner,
              reason: result.game.status
            });

            console.log(`Game ${data.gameId} ended: ${result.game.status}`);
          }

          console.log(`Move made in game ${data.gameId}: ${data.from}-${data.to}`);
        } else {
          socket.emit('error', result.error || 'Invalid move');
        }
      } catch (error) {
        socket.emit('error', 'Failed to make move');
        console.error('Error making move:', error);
      }
    });

    // 기권
    socket.on('resign', (gameId) => {
      try {
        const game = gameService.resignGame(gameId, playerId);

        if (game) {
          io.to(gameId).emit('game-over', {
            game,
            winner: game.winner,
            reason: 'resigned'
          });

          console.log(`Player ${playerId} resigned from game: ${gameId}`);
        } else {
          socket.emit('error', 'Failed to resign');
        }
      } catch (error) {
        socket.emit('error', 'Failed to resign');
        console.error('Error resigning:', error);
      }
    });

    // 무승부 제안
    socket.on('offer-draw', (gameId) => {
      try {
        const success = gameService.offerDraw(gameId, playerId);

        if (success) {
          const currentPlayer = gameService.getPlayer(playerId);

          socket.to(gameId).emit('draw-offered', {
            gameId,
            byPlayer: currentPlayer?.color || 'w'
          });

          console.log(`Draw offered in game ${gameId} by player: ${playerId}`);
        } else {
          socket.emit('error', 'Failed to offer draw');
        }
      } catch (error) {
        socket.emit('error', 'Failed to offer draw');
        console.error('Error offering draw:', error);
      }
    });

    // 무승부 수락
    socket.on('accept-draw', (gameId) => {
      try {
        const game = gameService.acceptDraw(gameId);

        if (game) {
          io.to(gameId).emit('game-over', {
            game,
            winner: 'draw',
            reason: 'draw'
          });

          console.log(`Draw accepted in game: ${gameId}`);
        } else {
          socket.emit('error', 'Failed to accept draw');
        }
      } catch (error) {
        socket.emit('error', 'Failed to accept draw');
        console.error('Error accepting draw:', error);
      }
    });

    // 무승부 거절
    socket.on('decline-draw', (gameId) => {
      socket.to(gameId).emit('error', 'Draw offer declined');
      console.log(`Draw declined in game: ${gameId}`);
    });

    // 연결 해제
    socket.on('disconnect', () => {
      console.log(`Client disconnected: ${socket.id}`);

      // 플레이어 연결 상태 업데이트
      gameService.updatePlayerConnection(playerId, false);

      // 게임에서 플레이어 퇴장 알림
      if (socket.data.gameId) {
        socket.to(socket.data.gameId).emit('player-left', {
          playerId,
          gameId: socket.data.gameId
        });

        console.log(`Player ${playerId} left game: ${socket.data.gameId}`);
      }

      // 일정 시간 후 플레이어 완전 제거 (재연결 대기)
      setTimeout(() => {
        const player = gameService.getPlayer(playerId);
        if (player && !player.connected) {
          gameService.removePlayer(playerId);
          console.log(`Player ${playerId} removed after timeout`);
        }
      }, 30000); // 30초 후 제거
    });

    // 에러 처리
    socket.on('error', (error) => {
      console.error(`Socket error for ${socket.id}:`, error);
    });
  });

  // 주기적으로 비활성 게임 정리
  setInterval(() => {
    // 구현 시 게임 정리 로직 추가
    console.log('Cleaning up inactive games...');
  }, 300000); // 5분마다
}