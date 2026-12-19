import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {removals} from './removals';
import {TheRemoval} from './theRemoval';

export const RemovalContext: FC<PropsWithChildren> = ({children}) => {
  const [removal, dispatch] = useReducer(removals.reduce, removals.initial);
  const value = useMemo(() => ({removal, dispatch}), [removal]);
  return <TheRemoval.Provider value={value}>{children}</TheRemoval.Provider>;
};
