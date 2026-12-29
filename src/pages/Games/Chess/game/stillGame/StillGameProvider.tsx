import {FC, PropsWithChildren} from 'react';
import {maybe} from '@ryandur/sand';
import {game} from '@components/chess';
import {useKeptGames} from '../../keptGames';
import {useOnlineGames} from '../../onlineGames';
import {openedGame} from '../../openedGame';
import {StillGame, StillGameContext} from './stillGameContext';

export const StillGameProvider: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const kept = useKeptGames().gameOn(id);
  const kind = openedGame.kindOf(kept);
  const timeLeft = kept.mBind(found => maybe(found.timeLeft)).orElse(undefined);
  const still = useOnlineGames().gameOn(id).map(({kind: listed, ...stands}): Omit<StillGame, 'id'> => ({
    ...stands, kind: {...listed, clock: maybe(listed.clock).or(() => maybe(kind.clock)).orElse(undefined)}
  })).orElse({kind, ...game.still(openedGame.from(kind, kept))});
  return <StillGameContext.Provider value={{id, timeLeft, ...still}}>{children}</StillGameContext.Provider>;
};
