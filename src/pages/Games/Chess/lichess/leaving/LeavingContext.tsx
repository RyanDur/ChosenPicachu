import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {leavings} from './leavings';
import {TheLeaving} from './theLeaving';

export const LeavingContext: FC<PropsWithChildren> = ({children}) => {
  const [leaving, dispatch] = useReducer(leavings.reduce, leavings.initial);
  const theLeaving = useMemo(() => ({leaving, dispatch}), [leaving]);
  return <TheLeaving.Provider value={theLeaving}>{children}</TheLeaving.Provider>;
};
