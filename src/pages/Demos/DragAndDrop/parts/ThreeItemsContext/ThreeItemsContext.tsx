import {FC, PropsWithChildren, useMemo, useReducer, useState} from 'react';
import {threeItems} from '../three-items';
import {useThreeItemsRules} from '../ThreeItemsRules';
import {ThreeItemsKept} from './three-items-kept';

export const ThreeItemsContext: FC<PropsWithChildren> = ({children}) => {
  const rules = useThreeItemsRules();
  const [renderedUnder, renderUnder] = useState(rules);
  const [items, dispatch] = useReducer(threeItems.next, threeItems.untouched);
  if (renderedUnder !== rules) {
    renderUnder(rules);
    dispatch(threeItems.switched);
  }
  return <ThreeItemsKept.Provider value={useMemo(() => ({items, dispatch}), [items])}>
    {children}
  </ThreeItemsKept.Provider>;
};
