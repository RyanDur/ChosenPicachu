import {FC} from 'react';
import {has} from '@ryandur/sand';
import {game} from './model';
import {useChessGame} from './Context';
import {HowToReachTheMenu} from './HowToReachTheMenu';
import './ChessNote.css';

export const ChessNote: FC = () => {
  const {played, reading} = useChessGame();
  const reason = game.reason(played);
  const claimSaid = reading.claimSaid();
  return has(reason)
    ? <p className="chess-note paragraph refusal-ink">{reason}</p>
    : <p className="chess-note paragraph">{claimSaid}{has(claimSaid) && <HowToReachTheMenu/>}</p>;
};
