import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {not} from '@ryandur/sand';
import {useKeptGames} from '../../keptGames';
import {removals} from './removals';
import {TheRemoval} from './theRemoval';

export const RemovalContext: FC<PropsWithChildren> = ({children}) => {
  const [removal, dispatch] = useReducer(removals.reduce, removals.initial);
  const {blocked, isKept} = useKeptGames();
  const hasTheBoardLeft = removals.boardOf(removal).map(id => not(isKept(id))).orElse(false);
  if (blocked && removal !== removals.initial) dispatch(removals.gamesBlocked());
  if (hasTheBoardLeft) dispatch(removals.boardLeftThePage());
  const theRemoval = useMemo(() => ({removal, dispatch}), [removal]);
  return <TheRemoval.Provider value={theRemoval}>{children}</TheRemoval.Provider>;
};
