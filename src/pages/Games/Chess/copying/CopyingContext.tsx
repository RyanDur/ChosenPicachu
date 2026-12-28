import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {useKeptGames} from '../kept';
import {copyings} from './copyings';
import {TheCopying} from './theCopying';

export const CopyingContext: FC<PropsWithChildren> = ({children}) => {
  const [copying, dispatch] = useReducer(copyings.reduce, copyings.initial);
  const {blocked} = useKeptGames();
  if (blocked && copying !== copyings.initial) dispatch(copyings.gamesBlocked());
  const theCopying = useMemo(() => ({copying, dispatch}), [copying]);
  return <TheCopying.Provider value={theCopying}>{children}</TheCopying.Provider>;
};
