import {FC, PropsWithChildren, useMemo, useState, useSyncExternalStore} from 'react';
import {nothing, some} from '@ryandur/sand';
import {useHydration} from '@components';
import {usePlayer} from '@components/lichess';
import {usePage} from '@page/pageWindow';
import {keptShelf} from './keptShelf';
import {HeldKeptGames, KeptGamesContext} from './keptGamesContext';

export const KeptGamesProvider: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const hydrated = useHydration();
  const {signedInAs} = usePlayer();
  const [shelf] = useState(() => keptShelf(page, signedInAs));
  const read = useSyncExternalStore(shelf.subscribe, shelf.now, shelf.now);
  const heldKeptGames = useMemo((): HeldKeptGames => ({
    read: hydrated ? some(read) : nothing(),
    canBeRead: shelf.canBeRead,
    keep: shelf.keep,
    copy: shelf.copy,
    remove: shelf.remove,
    onPlayedElsewhere: shelf.onPlayedElsewhere
  }), [hydrated, read, shelf]);
  return <KeptGamesContext.Provider value={heldKeptGames}>{children}</KeptGamesContext.Provider>;
};
