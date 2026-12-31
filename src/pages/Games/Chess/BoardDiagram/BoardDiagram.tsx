import {AriaAttributes, FC} from 'react';
import {classes} from '@components';
import {squares} from '@components/chess';
import {pieces} from '@components/chess/pieces';
import {useStillGame} from '../game/stillGame';
import {moveCount} from '../moveCount';
import {pieceLook, squareLook} from '../boardLook';
import {BottomSide} from '../gameKind';
import './BoardDiagram.css';

type BoardDiagramProps = Pick<AriaAttributes, 'aria-label'> & {bottomSide: BottomSide};

const turnedLook: Readonly<Record<BottomSide, string>> = {
  white: 'white-at-the-bottom',
  black: 'black-at-the-bottom',
  neither: ''
};

const boardSaid = (movesPlayed: number): string =>
  movesPlayed === 0 ? 'A board set up for a new game' : `The board after ${moveCount.said(movesPlayed)}`;

export const BoardDiagram: FC<BoardDiagramProps> = ({bottomSide, ...given}) => {
  const {movesPlayed, on} = useStillGame();
  const {'aria-label': name = boardSaid(movesPlayed)} = given;
  return <span role="img"
    className={classes.of('board-diagram wood-edged', turnedLook[bottomSide])}
    aria-label={name}>
    {squares.inOrder.map(square =>
      <span key={square} className={classes.of('diagrammed-square', squareLook.on(square))}>
        {on(square).whenOccupied(({side, kind}) =>
          <span className={pieceLook.of(side)}>{pieces.glyphOf(kind)}</span>)}
      </span>)}
  </span>;
};
