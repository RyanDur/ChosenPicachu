import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {threeItems} from '../three-items';
import {Kept} from './kept';

export const ThreeItemsContext: FC<PropsWithChildren> = ({children}) => {
  const [items, dispatch] = useReducer(threeItems.next, threeItems.untouched);
  return <Kept.Provider value={useMemo(() => ({items, dispatch}), [items])}>
    {children}
  </Kept.Provider>;
};
