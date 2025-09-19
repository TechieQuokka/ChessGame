// components/Board/ChessBoard.tsx
import React from 'react';
import { GameState, Square as SquareType, ChessPiece, PieceType, PieceColor } from '../../types/chess';
import Square from './Square';
import './ChessBoard.css';

interface ChessBoardProps {
  gameState: GameState;
  selectedSquare: SquareType | null;
  validMoves: SquareType[];
  lastMove: { from: SquareType; to: SquareType } | null;
  onSquareClick: (square: SquareType) => void;
  orientation?: 'white' | 'black';
}

const ChessBoard: React.FC<ChessBoardProps> = ({
  gameState,
  selectedSquare,
  validMoves,
  lastMove,
  onSquareClick,
  orientation = 'white'
}) => {
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['1', '2', '3', '4', '5', '6', '7', '8'];

  // 보드 방향에 따라 순서 조정
  const orderedFiles = orientation === 'white' ? files : [...files].reverse();
  const orderedRanks = orientation === 'white' ? [...ranks].reverse() : ranks;

  const squares = [];

  for (let rankIndex = 0; rankIndex < 8; rankIndex++) {
    for (let fileIndex = 0; fileIndex < 8; fileIndex++) {
      const rank = orderedRanks[rankIndex];
      const file = orderedFiles[fileIndex];
      const coordinate = `${file}${rank}` as SquareType;

      // 체스보드 색상 패턴 계산
      const isLight = (fileIndex + rankIndex) % 2 === 0;

      // 현재 위치의 말 정보 가져오기
      const piece = getPieceAtSquare(gameState.fen, coordinate);

      // 각종 상태 체크
      const isSelected = selectedSquare === coordinate;
      const isValidMove = validMoves.includes(coordinate);
      const isLastMove = !!(lastMove && (lastMove.from === coordinate || lastMove.to === coordinate));
      const isCheck = !!(gameState.isCheck && piece?.type === 'k' && piece?.color === gameState.turn);

      squares.push(
        <Square
          key={coordinate}
          coordinate={coordinate}
          piece={piece ?? undefined}
          isLight={isLight}
          isSelected={isSelected}
          isValidMove={isValidMove}
          isLastMove={isLastMove}
          isCheck={isCheck}
          onClick={onSquareClick}
        />
      );
    }
  }

  return (
    <div className="chessboard-container">
      <div className="chessboard" data-orientation={orientation}>
        {squares}
      </div>

      {/* 파일 라벨 (a-h) */}
      <div className="file-labels">
        {orderedFiles.map(file => (
          <div key={file} className="file-label">{file}</div>
        ))}
      </div>

      {/* 랭크 라벨 (1-8) */}
      <div className="rank-labels">
        {orderedRanks.map(rank => (
          <div key={rank} className="rank-label">{rank}</div>
        ))}
      </div>
    </div>
  );
};

// FEN 문자열에서 특정 위치의 말 정보를 가져오는 헬퍼 함수
const getPieceAtSquare = (fen: string, coordinate: SquareType): ChessPiece | null => {
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['1', '2', '3', '4', '5', '6', '7', '8'];

  const file = coordinate[0];
  const rank = coordinate[1];

  const fileIndex = files.indexOf(file);
  const rankIndex = ranks.indexOf(rank);

  if (fileIndex === -1 || rankIndex === -1) return null;

  // FEN의 보드 부분만 추출 (첫 번째 공백 전까지)
  const boardFen = fen.split(' ')[0];
  const rows = boardFen.split('/');

  // FEN은 8랭크부터 1랭크 순서로 표기되므로 인덱스 조정
  const fenRankIndex = 7 - rankIndex;
  const row = rows[fenRankIndex];

  let currentFileIndex = 0;

  for (const char of row) {
    if (char >= '1' && char <= '8') {
      // 숫자는 빈 칸의 개수
      currentFileIndex += parseInt(char);
    } else {
      // 문자는 말을 나타냄
      if (currentFileIndex === fileIndex) {
        const color = char === char.toUpperCase() ? 'w' : 'b';
        const type = char.toLowerCase();
        return { type: type as PieceType, color: color as PieceColor };
      }
      currentFileIndex++;
    }
  }

  return null;
};

export default ChessBoard;