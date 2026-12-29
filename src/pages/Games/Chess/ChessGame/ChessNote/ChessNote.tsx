import {FC} from 'react';
import {has, not} from '@ryandur/sand';
import {game} from '@components/chess';
import {useChessGame} from '../../game';
import {gameSetUp} from '../../gameSetUp';
import {useMovesCard} from '../../useMovesCard';
import './ChessNote.css';

export const ChessNote: FC = () => {
  const {kind, played, reading} = useChessGame();
  const {shown} = useMovesCard();
  const reason = game.reason(played);
  const claimSaid = gameSetUp.isPlayedHere(kind) ? reading.claimSaid() : '';
  return has(reason)
    ? <p className="chess-note paragraph refusal-ink">{reason}</p>
    : <p className="chess-note paragraph">
      {claimSaid}
      {has(claimSaid) && not(shown) && <> <span className="card-stand-in">Show the details to reach it.</span></>}
    </p>;
};
