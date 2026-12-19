import {FC} from 'react';
import {has} from '@ryandur/sand';
import {game} from './model';
import {useChessGame} from './Context';
import './ChessNote.css';

export const ChessNote: FC = () => {
  const {played, reading} = useChessGame();
  const reason = game.reason(played);
  return has(reason)
    ? <p className="chess-note paragraph refusal-ink">{reason}</p>
    : <p className="chess-note paragraph">{reading.claimSaid()}</p>;
};
