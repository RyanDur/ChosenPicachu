import {FC} from 'react';
import {game} from './model';
import {useChessGame} from './Context';

const ToMove: FC = () => <span className="chess-to-move turn-marked">to move</span>;

export const ChessSides: FC = () => {
  const {played} = useChessGame();
  const turn = game.turn(played);
  return <ul className="chess-sides" aria-label="The two sides, left to right">
    <li className="chess-side bold">White{turn === 'white' && <> <ToMove/></>}</li>
    <li className="chess-side bold">{turn === 'black' && <><ToMove/> </>}Black</li>
  </ul>;
};
