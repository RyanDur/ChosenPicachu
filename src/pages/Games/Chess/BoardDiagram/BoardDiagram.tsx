import {AriaAttributes, FC} from 'react';
import {maybe} from '@ryandur/sand';
import {classes} from '@components';
import {squares} from '@components/chess';
import {pieces, Side} from '@components/chess/pieces';
import {useStillGame} from '../game/stillGame';
import {moveCount} from '../moveCount';
import {pieceLook, squareLook} from '../boardLook';
import './BoardDiagram.css';

type BoardDiagramProps = Pick<AriaAttributes, 'aria-label'> & {bottomSide?: Side};

const turnedLook: Readonly<Record<Side, string>> = {white: 'white-at-the-bottom', black: 'black-at-the-bottom'};

const boardSaid = (movesPlayed: number): string =>
  movesPlayed === 0 ? 'A board set up for a new game' : `The board after ${moveCount.said(movesPlayed)}`;

export const BoardDiagram: FC<BoardDiagramProps> = ({bottomSide, 'aria-label': named}) => {
  const {movesPlayed, on} = useStillGame();
  return <span role="img"
    className={classes.of('board-diagram wood-edged', maybe(bottomSide).map(side => turnedLook[side]).orElse(undefined))}
    aria-label={maybe(named).orElse(boardSaid(movesPlayed))}>
    {squares.inOrder.map(square =>
      <span key={square} className={classes.of('diagrammed-square', squareLook.on(square))}>
        {on(square).whenOccupied(({side, kind}) =>
          <span className={pieceLook.of(side)}>{pieces.glyphOf(kind)}</span>)}
      </span>)}
  </span>;
};
