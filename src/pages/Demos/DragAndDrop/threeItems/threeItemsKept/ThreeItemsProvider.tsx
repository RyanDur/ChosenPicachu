import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {useThreeItemsBehavior} from '../threeItemsBehavior';
import {itemsUnder} from './itemsUnder';
import {ThreeItemsContext} from './threeItemsContext';

export const ThreeItemsProvider: FC<PropsWithChildren> = ({children}) => {
  const behavior = useThreeItemsBehavior();
  const [{under, items}, dispatch] = useReducer(itemsUnder.next, behavior, itemsUnder.fresh);
  if (under !== behavior) {
    dispatch(itemsUnder.switched({to: behavior}));
  }
  return <ThreeItemsContext.Provider value={useMemo(() => ({items, dispatch}), [items])}>
    {children}
  </ThreeItemsContext.Provider>;
};
