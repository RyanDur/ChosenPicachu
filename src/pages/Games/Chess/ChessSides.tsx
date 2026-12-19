import {FC} from 'react';
import {useChessGame} from './Context';
import {toMoveLook} from './toMoveLook';
import './ChessSides.css';

export const ChessSides: FC = () => {
  const {reading} = useChessGame();
  return <ul className="chess-sides" aria-label="The two sides, left to right">
    <li className="chess-side bold">White{reading.isToMove('white') &&
      <> <span className={toMoveLook}>to move</span></>}</li>
    <li className="chess-side bold">Black{reading.isToMove('black') &&
      <> <span className={toMoveLook}>to move</span></>}</li>
  </ul>;
};
