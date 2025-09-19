// routes/games.ts
import express from 'express';
import { GameService } from '../services/GameService';

const router = express.Router();
const gameService = new GameService();

// GET /api/games - 게임 목록 조회
router.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const games = await gameService.getAllGames();

    res.json({
      success: true,
      games: games.slice(0, limit),
      total: games.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch games'
    });
  }
});

// POST /api/games - 새 게임 생성
router.post('/', async (req, res) => {
  try {
    const { gameMode = 'local', playerId } = req.body;

    if (gameMode !== 'local' && gameMode !== 'online') {
      return res.status(400).json({
        success: false,
        error: 'Invalid game mode'
      });
    }

    const game = await gameService.createGame(gameMode, playerId);

    res.status(201).json({
      success: true,
      game
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to create game'
    });
  }
});

// GET /api/games/:id - 특정 게임 조회
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const game = gameService.getGame(id);

    if (!game) {
      return res.status(404).json({
        success: false,
        error: 'Game not found'
      });
    }

    res.json({
      success: true,
      game
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch game'
    });
  }
});

// POST /api/games/:id/moves - 말 이동
router.post('/:id/moves', async (req, res) => {
  try {
    const { id } = req.params;
    const { from, to, promotion } = req.body;

    if (!from || !to) {
      return res.status(400).json({
        success: false,
        error: 'From and to squares are required'
      });
    }

    const result = await gameService.makeMove(id, from, to, promotion);

    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to make move'
    });
  }
});

// DELETE /api/games/:id - 게임 기권/삭제
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { playerId } = req.body;

    if (playerId) {
      // 기권
      const game = gameService.resignGame(id, playerId);
      if (game) {
        res.json({
          success: true,
          game
        });
      } else {
        res.status(404).json({
          success: false,
          error: 'Game not found or player not in game'
        });
      }
    } else {
      // 게임 정리
      gameService.cleanupGame(id);
      res.json({
        success: true,
        message: 'Game cleaned up'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to process request'
    });
  }
});

// GET /api/games/waiting - 대기 중인 온라인 게임 목록
router.get('/status/waiting', (req, res) => {
  try {
    const waitingGames = gameService.getWaitingGames();

    res.json({
      success: true,
      games: waitingGames
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to fetch waiting games'
    });
  }
});

export default router;