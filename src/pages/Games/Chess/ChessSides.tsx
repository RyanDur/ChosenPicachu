import {FC} from 'react';
import {game} from './model';
import {useChessGame} from './Context';
import {toMoveLook} from './toMoveLook';
import './ChessSides.css';

export const ChessSides: FC = () => {
  const {played} = useChessGame();
  return <ul className="chess-sides" aria-label="The two sides, left to right">
    <li className="chess-side bold">White{game.isToMove(played, 'white') &&
      <> <span className={toMoveLook}>to move</span></>}</li>
    <li className="chess-side bold">Black{game.isToMove(played, 'black') &&
      <> <span className={toMoveLook}>to move</span></>}</li>
  </ul>;
};
