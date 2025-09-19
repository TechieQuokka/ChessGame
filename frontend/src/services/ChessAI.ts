// services/ChessAI.ts
import { Chess } from 'chess.js';

export type AILevel = 'beginner' | 'intermediate' | 'advanced';

export class ChessAI {
  private difficulty: AILevel;

  constructor(difficulty: AILevel = 'beginner') {
    this.difficulty = difficulty;
  }

  // AI가 최선의 수를 계산
  getBestMove(chess: Chess): string | null {
    const moves = chess.moves();
    if (moves.length === 0) return null;

    switch (this.difficulty) {
      case 'beginner':
        return this.getBeginnerMove(chess, moves);
      case 'intermediate':
        return this.getIntermediateMove(chess, moves);
      case 'advanced':
        return this.getAdvancedMove(chess, moves);
      default:
        return this.getRandomMove(moves);
    }
  }

  // 초급 AI: 랜덤 + 기본 전략
  private getBeginnerMove(chess: Chess, moves: string[]): string {
    // 30% 확률로 좋은 수, 70% 확률로 랜덤
    if (Math.random() < 0.3) {
      return this.getGoodMove(chess, moves);
    }
    return this.getRandomMove(moves);
  }

  // 중급 AI: 기본 전략 위주
  private getIntermediateMove(chess: Chess, moves: string[]): string {
    // 80% 확률로 좋은 수, 20% 확률로 랜덤
    if (Math.random() < 0.8) {
      return this.getGoodMove(chess, moves);
    }
    return this.getRandomMove(moves);
  }

  // 고급 AI: 미니맥스 알고리즘 적용
  private getAdvancedMove(chess: Chess, moves: string[]): string {
    return this.minimax(chess, 3, -Infinity, Infinity, true).move || this.getRandomMove(moves);
  }

  // 기본적인 좋은 수 선택 로직
  private getGoodMove(chess: Chess, moves: string[]): string {
    const moveScores: { move: string; score: number }[] = [];

    for (const move of moves) {
      chess.move(move);
      const score = this.evaluatePosition(chess);
      chess.undo();
      moveScores.push({ move, score });
    }

    // 점수가 높은 순으로 정렬
    moveScores.sort((a, b) => b.score - a.score);

    // 상위 30% 중에서 랜덤 선택 (약간의 무작위성 추가)
    const topMoves = moveScores.slice(0, Math.max(1, Math.floor(moves.length * 0.3)));
    return topMoves[Math.floor(Math.random() * topMoves.length)].move;
  }

  // 랜덤 수 선택
  private getRandomMove(moves: string[]): string {
    return moves[Math.floor(Math.random() * moves.length)];
  }

  // 포지션 평가 함수
  private evaluatePosition(chess: Chess): number {
    if (chess.isCheckmate()) {
      return chess.turn() === 'w' ? -9999 : 9999; // 흑이 이기면 높은 점수
    }
    if (chess.isDraw() || chess.isStalemate()) {
      return 0;
    }

    let score = 0;

    // 말의 가치 계산
    const board = chess.board();
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        const piece = board[i][j];
        if (piece) {
          const pieceValue = this.getPieceValue(piece.type);
          if (piece.color === 'b') {
            score += pieceValue;
          } else {
            score -= pieceValue;
          }
        }
      }
    }

    // 중앙 제어 보너스
    score += this.getCenterControlBonus(chess);

    // 개발 보너스 (개방된 라인, 말 개발 등)
    score += this.getDevelopmentBonus(chess);

    // 킹 안전도
    score += this.getKingSafety(chess);

    return score;
  }

  // 말의 가치
  private getPieceValue(type: string): number {
    const values: { [key: string]: number } = {
      'p': 100,   // 폰
      'n': 320,   // 나이트
      'b': 330,   // 비숍
      'r': 500,   // 룩
      'q': 900,   // 퀸
      'k': 20000  // 킹
    };
    return values[type] || 0;
  }

  // 중앙 제어 보너스
  private getCenterControlBonus(chess: Chess): number {
    let bonus = 0;
    const centerSquares = ['d4', 'd5', 'e4', 'e5'];

    for (const square of centerSquares) {
      const piece = chess.get(square as any);
      if (piece) {
        if (piece.color === 'b') {
          bonus += 10;
        } else {
          bonus -= 10;
        }
      }
    }
    return bonus;
  }

  // 개발 보너스
  private getDevelopmentBonus(chess: Chess): number {
    let bonus = 0;

    // 나이트와 비숍이 개발되었는지 확인
    const developmentSquares = {
      'b': ['b8', 'c8', 'f8', 'g8'], // 흑 말들의 초기 위치
      'w': ['b1', 'c1', 'f1', 'g1']  // 백 말들의 초기 위치
    };

    for (const color of ['b', 'w'] as const) {
      for (const square of developmentSquares[color]) {
        const piece = chess.get(square as any);
        if (!piece || (piece.type !== 'n' && piece.type !== 'b')) {
          // 말이 개발되었음
          if (color === 'b') {
            bonus += 5;
          } else {
            bonus -= 5;
          }
        }
      }
    }

    return bonus;
  }

  // 킹 안전도
  private getKingSafety(chess: Chess): number {
    let safety = 0;

    // 캐슬링 여부 확인
    const castlingRights = chess.getCastlingRights('b');
    if (!castlingRights.k && !castlingRights.q) {
      safety += 20; // 흑이 캐슬링을 완료했으면 보너스
    }

    const whiteCastling = chess.getCastlingRights('w');
    if (!whiteCastling.k && !whiteCastling.q) {
      safety -= 20; // 백이 캐슬링을 완료했으면 페널티
    }

    return safety;
  }

  // 미니맥스 알고리즘 (고급 AI용)
  private minimax(chess: Chess, depth: number, alpha: number, beta: number, isMaximizing: boolean): { score: number; move?: string } {
    if (depth === 0 || chess.isGameOver()) {
      return { score: this.evaluatePosition(chess) };
    }

    const moves = chess.moves();
    let bestMove: string | undefined;

    if (isMaximizing) {
      let maxEval = -Infinity;
      for (const move of moves) {
        chess.move(move);
        const eval_ = this.minimax(chess, depth - 1, alpha, beta, false);
        chess.undo();

        if (eval_.score > maxEval) {
          maxEval = eval_.score;
          bestMove = move;
        }

        alpha = Math.max(alpha, eval_.score);
        if (beta <= alpha) {
          break; // 알파-베타 가지치기
        }
      }
      return { score: maxEval, move: bestMove };
    } else {
      let minEval = Infinity;
      for (const move of moves) {
        chess.move(move);
        const eval_ = this.minimax(chess, depth - 1, alpha, beta, true);
        chess.undo();

        if (eval_.score < minEval) {
          minEval = eval_.score;
          bestMove = move;
        }

        beta = Math.min(beta, eval_.score);
        if (beta <= alpha) {
          break; // 알파-베타 가지치기
        }
      }
      return { score: minEval, move: bestMove };
    }
  }

  // 난이도 설정
  setDifficulty(difficulty: AILevel): void {
    this.difficulty = difficulty;
  }

  // 현재 난이도 반환
  getDifficulty(): AILevel {
    return this.difficulty;
  }
}