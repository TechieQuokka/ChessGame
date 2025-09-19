// utils/database.ts
import fs from 'fs/promises';
import path from 'path';
import { Game } from '../types/game';

export class JsonDatabase {
  private dataDir = path.join(__dirname, '../../data');
  private gamesFile = path.join(this.dataDir, 'games.json');

  constructor() {
    this.ensureDataDirectory();
  }

  private async ensureDataDirectory(): Promise<void> {
    try {
      await fs.access(this.dataDir);
    } catch {
      await fs.mkdir(this.dataDir, { recursive: true });
    }
  }

  async saveGame(game: Game): Promise<void> {
    let games: Game[] = [];

    try {
      const data = await fs.readFile(this.gamesFile, 'utf-8');
      games = JSON.parse(data);
    } catch (error) {
      // 파일이 없으면 빈 배열로 시작
      games = [];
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

    await fs.writeFile(this.gamesFile, JSON.stringify(games, null, 2));
  }

  async getGame(gameId: string): Promise<Game | null> {
    try {
      const data = await fs.readFile(this.gamesFile, 'utf-8');
      const games: Game[] = JSON.parse(data);
      return games.find(g => g.id === gameId) || null;
    } catch (error) {
      return null;
    }
  }

  async getGames(limit = 10): Promise<Game[]> {
    try {
      const data = await fs.readFile(this.gamesFile, 'utf-8');
      const games: Game[] = JSON.parse(data);
      return games.slice(-limit).reverse(); // 최신순
    } catch (error) {
      return [];
    }
  }

  async deleteGame(gameId: string): Promise<boolean> {
    try {
      const data = await fs.readFile(this.gamesFile, 'utf-8');
      const games: Game[] = JSON.parse(data);
      const filteredGames = games.filter(g => g.id !== gameId);

      if (filteredGames.length !== games.length) {
        await fs.writeFile(this.gamesFile, JSON.stringify(filteredGames, null, 2));
        return true;
      }

      return false;
    } catch (error) {
      return false;
    }
  }

  async getGamesByPlayer(playerId: string): Promise<Game[]> {
    try {
      const data = await fs.readFile(this.gamesFile, 'utf-8');
      const games: Game[] = JSON.parse(data);
      return games.filter(g =>
        g.whitePlayerId === playerId || g.blackPlayerId === playerId
      );
    } catch (error) {
      return [];
    }
  }

  async getGamesByStatus(status: string): Promise<Game[]> {
    try {
      const data = await fs.readFile(this.gamesFile, 'utf-8');
      const games: Game[] = JSON.parse(data);
      return games.filter(g => g.status === status);
    } catch (error) {
      return [];
    }
  }
}