import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {removals} from './removals';
import {TheRemoval} from './theRemoval';

export const RemovalContext: FC<PropsWithChildren> = ({children}) => {
  const [removal, dispatch] = useReducer(removals.reduce, removals.initial);
  const theRemoval = useMemo(() => ({removal, dispatch}), [removal]);
  return <TheRemoval.Provider value={theRemoval}>{children}</TheRemoval.Provider>;
};
