import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {useThreeItemsBehavior} from '../ThreeItemsBehavior';
import {itemsUnder} from './items-under';
import {ThreeItemsKept} from './three-items-kept';

export const ThreeItemsContext: FC<PropsWithChildren> = ({children}) => {
  const behavior = useThreeItemsBehavior();
  const [{under, items}, dispatch] = useReducer(itemsUnder.next, behavior, itemsUnder.fresh);
  if (under !== behavior) {
    dispatch(itemsUnder.switched({to: behavior}));
  }
  return <ThreeItemsKept.Provider value={useMemo(() => ({items, dispatch}), [items])}>
    {children}
  </ThreeItemsKept.Provider>;
};
