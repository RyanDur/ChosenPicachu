import {FC} from 'react';
import {not} from '@ryandur/sand';
import {CarriedLink} from '@navigation/carried-link';
import {game, pieces} from './model';
import {useChessGame} from './Context';
import {BoardPicture} from './BoardPicture';
import {gamePlaces} from './gamePlaces';
import {movesCounted} from './movesCounted';
import {toMoveLook} from './toMoveLook';

export const KeptBoard: FC<{id: string}> = ({id}) => {
  const {played, reading} = useChessGame();
  return <li className="board-card card club-outlined rounded-corners">
    <BoardPicture/>
    <h4 className="paragraph bold">White against Black</h4>
    {not(reading.hasEnded()) && <p className={toMoveLook}>{pieces.sideNamed(game.turn(played))} to move</p>}
    <p className="caption">{movesCounted.said(played.moves)} played.</p>
    <CarriedLink className="board-link club-pressable rounded-corners paragraph bold reachable"
      to={gamePlaces.toGame(id)}>Continue</CarriedLink>
  </li>;
};
