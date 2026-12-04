import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {keptUnder} from './kept-under';
import {ThreeItemsKept} from './three-items-kept';

export const ThreeItemsContext: FC<PropsWithChildren> = ({children}) => {
  const [kept, send] = useReducer(keptUnder.next, keptUnder.fresh);
  return <ThreeItemsKept.Provider value={useMemo(() => ({kept, send}), [kept])}>
    {children}
  </ThreeItemsKept.Provider>;
};
