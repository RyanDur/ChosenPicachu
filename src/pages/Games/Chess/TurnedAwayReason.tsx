import {FC} from 'react';
import {game} from './model';
import {useChessGame} from './Context';
import './TurnedAwayReason.css';

export const TurnedAwayReason: FC = () => {
  const {played} = useChessGame();
  return <p className="chess-reason paragraph refusal-ink">{game.reason(played)}</p>;
};
