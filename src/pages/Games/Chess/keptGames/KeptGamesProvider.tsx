import {FC, PropsWithChildren, useMemo, useState, useSyncExternalStore} from 'react';
import {nothing, some} from '@ryandur/sand';
import {useHydrated} from '@components';
import {usePage} from '@page/thePage';
import {usePlayer} from '../lichess';
import {keptShelf} from './keptShelf';
import {HeldShelf, ShelfContext} from './shelfContext';

export const KeptGamesProvider: FC<PropsWithChildren> = ({children}) => {
  const page = usePage();
  const hydrated = useHydrated();
  const {signedInAs} = usePlayer();
  const [shelf] = useState(() => keptShelf(page, signedInAs));
  const read = useSyncExternalStore(shelf.subscribe, shelf.now, shelf.now);
  const heldShelf = useMemo((): HeldShelf => ({
    read: hydrated ? some(read) : nothing(),
    canBeRead: shelf.canBeRead,
    keep: shelf.keep,
    copy: shelf.copy,
    remove: shelf.remove,
    onPlayedElsewhere: shelf.onPlayedElsewhere
  }), [hydrated, read, shelf]);
  return <ShelfContext.Provider value={heldShelf}>{children}</ShelfContext.Provider>;
};
