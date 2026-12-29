import {FC, PropsWithChildren} from 'react';
import {maybe} from '@ryandur/sand';
import {useKeptGames} from '../../keptGames';
import {game} from '../../model';
import {useOnlineGames} from '../../onlineGames';
import {openedGame} from '../../openedGame';
import {TheStillGame} from './theStillGame';

export const StillGame: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const kept = useKeptGames().gameOn(id);
  const kind = openedGame.kindOf(kept);
  const timeLeft = kept.mBind(found => maybe(found.timeLeft)).orElse(undefined);
  const still = useOnlineGames().gameOn(id).map(({kind: listed, ...stands}): Omit<TheStillGame, 'id'> => ({
    ...stands, kind: {...listed, clock: maybe(listed.clock).or(() => maybe(kind.clock)).orElse(undefined)}
  })).orElse({kind, ...game.still(openedGame.from(kind, kept))});
  return <TheStillGame.Provider value={{id, timeLeft, ...still}}>{children}</TheStillGame.Provider>;
};
