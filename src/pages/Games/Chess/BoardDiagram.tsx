import {FC, HTMLAttributes} from 'react';
import {empty} from '@ryandur/sand';
import {classes} from '@components';
import {pieces, squares} from './model';
import {useChessGame} from './Context';
import {movesCounted} from './movesCounted';
import {pieceLook} from './pieceLook';
import {squareWood} from './squareWood';
import './BoardDiagram.css';

export const BoardDiagram: FC<Pick<HTMLAttributes<HTMLElement>, 'className'>> = ({className}) => {
  const {played, reading} = useChessGame();
  return <span className={classes.of('board-diagram wood-edged', className)} role="img" aria-label={empty(played.moves)
    ? 'A board set up for a new game'
    : `The board after ${movesCounted.said(played.moves)}`}>
    {squares.inOrder.map(square =>
      <span key={square} className={classes.of('diagrammed-square', squareWood.on(square))}>
        {reading.on(square).whenOccupied(({side, kind}) =>
          <span className={pieceLook.of(side)}>{pieces.glyphOf(kind)}</span>)}
      </span>)}
  </span>;
};
