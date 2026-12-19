import {FC} from 'react';
import {game} from './model';
import {useChessGame} from './Context';
import {toMoveLook} from './toMoveLook';
import './ChessSides.css';

export const ChessSides: FC = () => {
  const {played} = useChessGame();
  const turn = game.turn(played);
  return <ul className="chess-sides" aria-label="The two sides, left to right">
    <li className="chess-side bold">White{turn === 'white' && <> <span className={toMoveLook}>to move</span></>}</li>
    <li className="chess-side bold">{turn === 'black' && <><span className={toMoveLook}>to move</span> </>}Black</li>
  </ul>;
};
