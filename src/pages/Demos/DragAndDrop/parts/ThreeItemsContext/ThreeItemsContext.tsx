import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {useThreeItemsRules} from '../ThreeItemsRules';
import {itemsUnder} from './items-under';
import {ThreeItemsKept} from './three-items-kept';

export const ThreeItemsContext: FC<PropsWithChildren> = ({children}) => {
  const rules = useThreeItemsRules();
  const [{under, items}, dispatch] = useReducer(itemsUnder.next, rules, itemsUnder.fresh);
  if (under !== rules) {
    dispatch(itemsUnder.switched(rules));
  }
  return <ThreeItemsKept.Provider value={useMemo(() => ({items, dispatch}), [items])}>
    {children}
  </ThreeItemsKept.Provider>;
};
