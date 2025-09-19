// components/Board/Square.tsx
import React from 'react';
import { ChessPiece, Square as SquareType } from '../../types/chess';
import Piece from './Piece';
import './Square.css';

interface SquareProps {
  coordinate: SquareType;
  piece?: ChessPiece;
  isLight: boolean;
  isSelected: boolean;
  isValidMove: boolean;
  isLastMove: boolean;
  isCheck: boolean;
  onClick: (coordinate: SquareType) => void;
}

const Square: React.FC<SquareProps> = ({
  coordinate,
  piece,
  isLight,
  isSelected,
  isValidMove,
  isLastMove,
  isCheck,
  onClick
}) => {
  const handleClick = () => {
    onClick(coordinate);
  };

  const getSquareClasses = () => {
    const classes = ['square'];

    if (isLight) {
      classes.push('square--light');
    } else {
      classes.push('square--dark');
    }

    if (isSelected) {
      classes.push('square--selected');
    }

    if (isValidMove) {
      classes.push('square--valid-move');
    }

    if (isLastMove) {
      classes.push('square--last-move');
    }

    if (isCheck && piece?.type === 'k') {
      classes.push('square--check');
    }

    return classes.join(' ');
  };

  return (
    <div
      className={getSquareClasses()}
      onClick={handleClick}
      data-coordinate={coordinate}
    >
      {piece && <Piece type={piece.type} color={piece.color} />}
      {isValidMove && !piece && <div className="move-indicator" />}
      <div className="coordinate-label">
        {coordinate}
      </div>
    </div>
  );
};

export default Square;