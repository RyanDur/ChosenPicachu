import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {useThreeItemsRule} from '../ThreeItemsRule';
import {itemsUnder} from './items-under';
import {ThreeItemsKept} from './three-items-kept';

export const ThreeItemsContext: FC<PropsWithChildren> = ({children}) => {
  const rule = useThreeItemsRule();
  const [{under, items}, dispatch] = useReducer(itemsUnder.next, rule, itemsUnder.fresh);
  if (under !== rule) {
    dispatch(itemsUnder.switched(rule));
  }
  return <ThreeItemsKept.Provider value={useMemo(() => ({items, dispatch}), [items])}>
    {children}
  </ThreeItemsKept.Provider>;
};
