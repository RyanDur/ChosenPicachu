import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {game} from './model';
import {useChessGame} from './Context';
import {useMovesCard} from './useMovesCard';
import './ChessNote.css';

export const ChessNote: FC = () => {
  const {played, reading} = useChessGame();
  const {shown} = useMovesCard();
  const reason = game.reason(played);
  const claimSaid = reading.claimSaid();
  return has(reason)
    ? <p className="chess-note paragraph refusal-ink">{reason}</p>
    : <p className="chess-note paragraph">
      {claimSaid}
      {has(claimSaid) && not(shown) && <> <span className="card-stand-in">Show the details to reach it.</span></>}
    </p>;
};
