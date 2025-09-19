// components/Board/Piece.tsx
import React from 'react';
import { PieceType, PieceColor } from '../../types/chess';
import './Piece.css';

interface PieceProps {
  type: PieceType;
  color: PieceColor;
}

const Piece: React.FC<PieceProps> = ({ type, color }) => {
  const getPieceSymbol = (pieceType: PieceType, pieceColor: PieceColor): string => {
    const symbols = {
      w: {
        k: '♔', // White King
        q: '♕', // White Queen
        r: '♖', // White Rook
        b: '♗', // White Bishop
        n: '♘', // White Knight
        p: '♙'  // White Pawn
      },
      b: {
        k: '♚', // Black King
        q: '♛', // Black Queen
        r: '♜', // Black Rook
        b: '♝', // Black Bishop
        n: '♞', // Black Knight
        p: '♟'  // Black Pawn
      }
    };

    return symbols[pieceColor][pieceType];
  };

  return (
    <span
      className={`piece piece--${color}`}
      data-piece={`${color}${type}`}
    >
      {getPieceSymbol(type, color)}
    </span>
  );
};

export default Piece;