import {Maybe} from '@ryandur/sand';
import {CSSProperties} from 'react';
import {Square, squares} from '@components/chess';

type PieceSlide = {
  readonly className: () => string;
  readonly startingPlace: () => CSSProperties;
};

export const pieceSlide = (cameFrom: Maybe<Square>, square: Square): PieceSlide => ({
  className: () => cameFrom.map(() => 'slid-in').orElse(''),
  startingPlace: () => cameFrom.map((from): CSSProperties => {
    const {row, column} = squares.distanceBack(from, square);
    return {'--slid-rows': row, '--slid-columns': column};
  }).orElse({})
});
