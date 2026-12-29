import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {leavings} from './leavings';
import {LeavingContext} from './leavingContext';

export const LeavingProvider: FC<PropsWithChildren> = ({children}) => {
  const [leaving, dispatch] = useReducer(leavings.reduce, leavings.initial);
  const heldLeaving = useMemo(() => ({leaving, dispatch}), [leaving]);
  return <LeavingContext.Provider value={heldLeaving}>{children}</LeavingContext.Provider>;
};
