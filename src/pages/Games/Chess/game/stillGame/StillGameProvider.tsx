import {FC, PropsWithChildren} from 'react';
import {maybe} from '@ryandur/sand';
import {game} from '@components/chess/game';
import {recordedGame} from '../../recordedGame';
import {gameKind} from '../../gameKind';
import {useKeptGames} from '../../keptGames';
import {useOnlineGames} from '../../onlineGames';
import {StillGame, StillGameContext} from './stillGameContext';

export const StillGameProvider: FC<PropsWithChildren<{id: string}>> = ({id, children}) => {
  const kept = useKeptGames().gameOn(id);
  const kind = gameKind.of(kept);
  const timeLeft = kept.mBind(found => maybe(found.timeLeft)).orElse(undefined);
  const still = useOnlineGames().gameOn(id).map(({kind: listed, ...stands}): Omit<StillGame, 'id'> => ({
    ...stands, kind: {...listed, clock: maybe(listed.clock).or(() => maybe(kind.clock)).orElse(undefined)}
  })).orElse({kind, ...game.still(recordedGame.of(kind, kept))});
  return <StillGameContext.Provider value={{id, timeLeft, ...still}}>{children}</StillGameContext.Provider>;
};
