import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {threeItems} from '../three-items';
import {ThreeItemsKept} from './three-items-kept';

export const ThreeItemsContext: FC<PropsWithChildren> = ({children}) => {
  const [items, dispatch] = useReducer(threeItems.next, threeItems.untouched);
  return <ThreeItemsKept.Provider value={useMemo(() => ({items, dispatch}), [items])}>
    {children}
  </ThreeItemsKept.Provider>;
};
