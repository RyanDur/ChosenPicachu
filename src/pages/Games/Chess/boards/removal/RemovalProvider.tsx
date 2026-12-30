import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {not} from '@ryandur/sand';
import {useKeptGames} from '../../keptGames';
import {removals} from './removals';
import {RemovalContext} from './removalContext';

export const RemovalProvider: FC<PropsWithChildren> = ({children}) => {
  const [removal, dispatch] = useReducer(removals.reduce, removals.initial);
  const {blocked, isKept} = useKeptGames();
  const hasTheBoardLeft = removals.boardOf(removal).map(id => not(isKept(id))).orElse(false);
  if (blocked && removal !== removals.initial) dispatch(removals.storageBlocked());
  if (hasTheBoardLeft) dispatch(removals.boardLeftThePage());
  const heldRemoval = useMemo(() => ({removal, dispatch}), [removal]);
  return <RemovalContext.Provider value={heldRemoval}>{children}</RemovalContext.Provider>;
};
