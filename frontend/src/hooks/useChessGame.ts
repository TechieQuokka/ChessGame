// hooks/useChessGame.ts
import { useState, useCallback, useRef, useEffect } from 'react';
import { Chess } from 'chess.js';
import { GameState, Move, Square, GameStatus } from '../types/chess';
import { ChessAI, AILevel } from '../services/ChessAI';

// getGameState 함수를 먼저 정의 (훅 외부에서)
const getInitialGameState = (chess: Chess): GameState => {
  const history = chess.history({ verbose: true });

  return {
    fen: chess.fen(),
    pgn: chess.pgn(),
    turn: chess.turn(),
    isCheck: chess.inCheck(),
    isCheckmate: chess.isCheckmate(),
    isStalemate: chess.isStalemate(),
    isDraw: chess.isDraw(),
    isGameOver: chess.isGameOver(),
    moveHistory: history.map(move => ({
      from: move.from,
      to: move.to,
      piece: move.piece,
      captured: move.captured,
      promotion: move.promotion,
      san: move.san
    })),
    gameStatus: determineGameStatus(chess)
  };
};

const determineGameStatus = (chess: Chess): GameStatus => {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? 'black_wins' : 'white_wins';
  }
  if (chess.isStalemate()) return 'stalemate';
  if (chess.isDraw()) return 'draw';
  if (chess.inCheck()) return 'check';
  return 'playing';
};

export const useChessGame = (gameMode: 'human' | 'ai' = 'human', aiLevel: AILevel = 'beginner') => {
  const chessRef = useRef(new Chess());
  const aiRef = useRef(new ChessAI(aiLevel));
  const [gameState, setGameState] = useState<GameState>(() => getInitialGameState(chessRef.current));
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [validMoves, setValidMoves] = useState<Square[]>([]);
  const [lastMove, setLastMove] = useState<Move | null>(null);
  const [isAIThinking, setIsAIThinking] = useState(false);

  const getGameState = useCallback((chess: Chess): GameState => {
    const history = chess.history({ verbose: true });

    return {
      fen: chess.fen(),
      pgn: chess.pgn(),
      turn: chess.turn(),
      isCheck: chess.inCheck(),
      isCheckmate: chess.isCheckmate(),
      isStalemate: chess.isStalemate(),
      isDraw: chess.isDraw(),
      isGameOver: chess.isGameOver(),
      moveHistory: history.map(move => ({
        from: move.from,
        to: move.to,
        piece: move.piece,
        captured: move.captured,
        promotion: move.promotion,
        san: move.san
      })),
      gameStatus: determineGameStatus(chess)
    };
  }, []);

  const makeMove = useCallback((from: Square, to: Square, promotion?: string) => {
    try {
      const move = chessRef.current.move({
        from: from as any,
        to: to as any,
        promotion
      });

      if (move) {
        const newGameState = getGameState(chessRef.current);
        setGameState(newGameState);
        setLastMove({
          from: move.from,
          to: move.to,
          piece: move.piece,
          captured: move.captured,
          promotion: move.promotion,
          san: move.san
        });
        setSelectedSquare(null);
        setValidMoves([]);
        return { success: true, move };
      } else {
        return { success: false, error: 'Invalid move' };
      }
    } catch (error) {
      return { success: false, error: (error as Error).message };
    }
  }, [getGameState]);

  const selectSquare = useCallback((square: Square) => {
    const piece = chessRef.current.get(square as any);

    if (selectedSquare === square) {
      // 같은 칸을 다시 클릭하면 선택 해제
      setSelectedSquare(null);
      setValidMoves([]);
    } else if (selectedSquare) {
      // 선택된 말이 있는 경우, 이동 가능한지 확인
      const possibleMoves = chessRef.current.moves({ square: selectedSquare as any, verbose: true });
      const targetMove = possibleMoves.find(move => move.to === square);

      if (targetMove) {
        // 유효한 이동인 경우
        const movingPiece = chessRef.current.get(selectedSquare as any);
        const needsPromotion = movingPiece && movingPiece.type === 'p' &&
          ((movingPiece.color === 'w' && square[1] === '8') ||
           (movingPiece.color === 'b' && square[1] === '1'));

        if (needsPromotion) {
          // 승진이 필요한 경우 - 일단 퀸으로 자동 승진
          makeMove(selectedSquare, square, 'q');
        } else {
          makeMove(selectedSquare, square);
        }
      } else if (piece && piece.color === chessRef.current.turn()) {
        // 자신의 다른 말을 선택한 경우
        setSelectedSquare(square);
        const moves = chessRef.current.moves({ square: square as any, verbose: false });
        setValidMoves(moves);
      } else {
        // 유효하지 않은 이동이거나 빈 칸
        setSelectedSquare(null);
        setValidMoves([]);
      }
    } else if (piece && piece.color === chessRef.current.turn()) {
      // 자신의 말을 선택한 경우
      setSelectedSquare(square);
      const moves = chessRef.current.moves({ square: square as any, verbose: false });
      setValidMoves(moves);
    } else {
      // 빈 칸이나 상대방 말을 클릭한 경우
      setSelectedSquare(null);
      setValidMoves([]);
    }
  }, [selectedSquare, validMoves, makeMove]);

  const undoMove = useCallback(() => {
    const undoneMove = chessRef.current.undo();
    if (undoneMove) {
      const newGameState = getGameState(chessRef.current);
      setGameState(newGameState);
      setSelectedSquare(null);
      setValidMoves([]);
      setLastMove(null);
      return true;
    }
    return false;
  }, [getGameState]);

  const resetGame = useCallback(() => {
    chessRef.current.reset();
    const newGameState = getGameState(chessRef.current);
    setGameState(newGameState);
    setSelectedSquare(null);
    setValidMoves([]);
    setLastMove(null);
  }, [getGameState]);

  const loadGame = useCallback((fen: string) => {
    try {
      chessRef.current.load(fen);
      const newGameState = getGameState(chessRef.current);
      setGameState(newGameState);
      setSelectedSquare(null);
      setValidMoves([]);
      setLastMove(null);
      return true;
    } catch (error) {
      return false;
    }
  }, [getGameState]);

  const getPiece = useCallback((square: Square) => {
    return chessRef.current.get(square as any);
  }, []);

  const isValidMove = useCallback((from: Square, to: Square) => {
    try {
      const move = chessRef.current.move({ from: from as any, to: to as any });
      if (move) {
        chessRef.current.undo();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  // AI 이동 처리
  const makeAIMove = useCallback(async () => {
    if (gameMode !== 'ai' || gameState.turn !== 'b' || gameState.isGameOver || isAIThinking) {
      return;
    }

    setIsAIThinking(true);

    // AI가 생각하는 시간을 시뮬레이션 (500ms ~ 2초)
    const thinkingTime = 500 + Math.random() * 1500;

    await new Promise(resolve => setTimeout(resolve, thinkingTime));

    const aiMove = aiRef.current.getBestMove(chessRef.current);

    if (aiMove) {
      try {
        const move = chessRef.current.move(aiMove);
        if (move) {
          const newGameState = getGameState(chessRef.current);
          setGameState(newGameState);
          setLastMove({
            from: move.from,
            to: move.to,
            piece: move.piece,
            captured: move.captured,
            promotion: move.promotion,
            san: move.san
          });
          setSelectedSquare(null);
          setValidMoves([]);
        }
      } catch (error) {
        console.error('AI move failed:', error);
      }
    }

    setIsAIThinking(false);
  }, [gameMode, gameState.turn, gameState.isGameOver, isAIThinking, getGameState]);

  // AI 이동 트리거
  useEffect(() => {
    if (gameMode === 'ai' && gameState.turn === 'b' && !gameState.isGameOver) {
      makeAIMove();
    }
  }, [gameMode, gameState.turn, gameState.isGameOver, makeAIMove]);

  // AI 난이도 변경
  const setAIDifficulty = useCallback((level: AILevel) => {
    aiRef.current.setDifficulty(level);
  }, []);

  return {
    gameState,
    selectedSquare,
    validMoves,
    lastMove,
    isAIThinking,
    makeMove,
    selectSquare,
    undoMove,
    resetGame,
    loadGame,
    getPiece,
    isValidMove,
    setAIDifficulty,
    aiLevel: aiRef.current.getDifficulty()
  };
};