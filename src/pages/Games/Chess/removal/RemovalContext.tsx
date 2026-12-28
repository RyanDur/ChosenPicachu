import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {useKeptGames} from '../kept';
import {removals} from './removals';
import {TheRemoval} from './theRemoval';

export const RemovalContext: FC<PropsWithChildren> = ({children}) => {
  const [removal, dispatch] = useReducer(removals.reduce, removals.initial);
  const {blocked} = useKeptGames();
  if (blocked && removal !== removals.initial) dispatch(removals.gamesBlocked());
  const theRemoval = useMemo(() => ({removal, dispatch}), [removal]);
  return <TheRemoval.Provider value={theRemoval}>{children}</TheRemoval.Provider>;
};
