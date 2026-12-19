import {FC} from 'react';
import {empty} from '@ryandur/sand';
import {classes} from '@components';
import {Game, game, squares} from './model';
import {ChessPiece} from './ChessPiece';
import {squareWood} from './squareWood';
import './BoardPicture.css';

const named = ({moves}: Pick<Game, 'moves'>): string =>
  empty(moves) ? 'A board set up for a new game' : `The board after ${moves.length} ${moves.length === 1 ? 'move' : 'moves'}`;

export const BoardPicture: FC<Pick<Game, 'moves'>> = ({moves}) => {
  const placed = game.placement({...game.start, moves});
  return <span className="board-picture wood-edged" role="img" aria-label={named({moves})}>
    {squares.inOrder.map(square => {
      const piece = placed.get(square);
      return <span key={square} className={classes.of('pictured-square', squareWood.on(square))}>
        {piece && <ChessPiece piece={piece}/>}
      </span>;
    })}
  </span>;
};
