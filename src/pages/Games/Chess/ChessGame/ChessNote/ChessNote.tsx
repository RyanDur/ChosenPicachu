import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {spokenGame} from '@components/chess/game';
import {useChessGame} from '../../game';
import {gameKind} from '../../gameKind';
import {useMovesCard} from '../../chessAddress';
import './ChessNote.css';

export const ChessNote: FC = () => {
  const {kind, played, reading} = useChessGame();
  const {shown} = useMovesCard();
  const reason = spokenGame.reason(played);
  const claimSaid = gameKind.isPlayedHere(kind) ? reading.claimSaid() : '';
  return has(reason)
    ? <p className="chess-note paragraph refusal-ink">{reason}</p>
    : <p className="chess-note paragraph">
      {claimSaid}
      {has(claimSaid) && not(shown) && <> <span className="card-stand-in">Show the details to reach it.</span></>}
    </p>;
};
