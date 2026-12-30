import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {useGameReading} from '../../game/gameReading';
import {useOpenGame} from '../../game/openGame';
import {gameKind} from '../../gameKind';
import {useMovesCard} from '../../chessAddress';
import './ChessNote.css';

export const ChessNote: FC = () => {
  const {kind} = useOpenGame();
  const reading = useGameReading();
  const {shown} = useMovesCard();
  const refusalSaid = reading.refusalSaid();
  const claimSaid = gameKind.isPlayedHere(kind) ? reading.claimSaid() : '';
  return has(refusalSaid)
    ? <p className="chess-note paragraph refusal-ink">{refusalSaid}</p>
    : <p className="chess-note paragraph">
      {claimSaid}
      {has(claimSaid) && not(shown) && <> <span className="card-stand-in">Show the details to reach it.</span></>}
    </p>;
};
