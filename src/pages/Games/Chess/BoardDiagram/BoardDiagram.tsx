import {FC, HTMLAttributes} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {pieces, squares} from '@components/chess';
import {useStillGame} from '../game/stillGame';
import {movesCounted} from '../movesCounted';
import {pieceLook} from '../pieceLook';
import {squareWood} from '../squareWood';
import './BoardDiagram.css';

const boardSaid = (movesPlayed: number): string =>
  movesPlayed === 0 ? 'A board set up for a new game' : `The board after ${movesCounted.said(movesPlayed)}`;

export const BoardDiagram: FC<Pick<HTMLAttributes<HTMLElement>, 'className' | 'aria-label'>> = ({
  className, 'aria-label': named
}) => {
  const {movesPlayed, on} = useStillGame();
  return <span className={classes.of('board-diagram wood-edged', className)} role="img"
    aria-label={maybe(named).orElse(boardSaid(movesPlayed))}>
    {squares.inOrder.map(square =>
      <span key={square} className={classes.of('diagrammed-square', squareWood.on(square))}>
        {on(square).whenOccupied(({side, kind}) =>
          <span className={pieceLook.of(side)}>{pieces.glyphOf(kind)}</span>)}
      </span>)}
  </span>;
};
