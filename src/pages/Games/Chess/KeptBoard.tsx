import {FC} from 'react';
import {not} from '@ryandur/sand';
import {CarriedLink} from '@navigation/carried-link';
import {game, pieces} from './model';
import {KeptGame} from './kept';
import {BoardPicture} from './BoardPicture';
import {gamePlaces} from './gamePlaces';
import {openedGame} from './openedGame';
import {toMoveLook} from './toMoveLook';

export const KeptBoard: FC<KeptGame> = kept => {
  const {id, moves} = kept;
  return <li className="board-card card club-outlined rounded-corners">
    <BoardPicture moves={moves}/>
    <h4 className="paragraph bold">White against Black</h4>
    {not(openedGame.hasEnded(kept)) &&
      <p className={toMoveLook}>{pieces.sideNamed(game.turn(openedGame.from(kept)))} to move</p>}
    <p className="caption">{moves.length} {moves.length === 1 ? 'move' : 'moves'} played.</p>
    <CarriedLink className="board-link club-pressable rounded-corners paragraph bold reachable"
      to={gamePlaces.toGame(id)}>Continue</CarriedLink>
  </li>;
};
