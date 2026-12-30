import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {useThreeItemsBehavior} from '../threeItemsBehavior';
import {behaviorItems} from './behaviorItems';
import {ThreeItemsContext} from './threeItemsContext';

export const ThreeItemsProvider: FC<PropsWithChildren> = ({children}) => {
  const behavior = useThreeItemsBehavior();
  const [{behavior: itemsBehavior, items}, dispatch] = useReducer(behaviorItems.next, behavior, behaviorItems.fresh);
  if (itemsBehavior !== behavior) {
    dispatch(behaviorItems.switched({to: behavior}));
  }
  return <ThreeItemsContext.Provider value={useMemo(() => ({items, dispatch}), [items])}>
    {children}
  </ThreeItemsContext.Provider>;
};
