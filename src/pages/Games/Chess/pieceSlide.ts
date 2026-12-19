import {maybe} from '@ryandur/sand';
import {CSSProperties} from 'react';
import {game, Game, Square, squares} from './model';

type PieceSlide = {
  readonly className: () => string;
  readonly startingPlace: () => CSSProperties;
};

export const pieceSlide = (played: Game, square: Square): PieceSlide => {
  const landedHere = game.lastMove(played).mBind(move => maybe(move.to === square ? move : undefined));
  return {
    className: () => landedHere.map(() => 'slid-in').orElse(''),
    startingPlace: () => landedHere.map(({from, to}): CSSProperties => {
      const {row, column} = squares.distanceBack(from, to);
      return {'--slid-rows': row, '--slid-columns': column};
    }).orElse({})
  };
};
