import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {starts} from './starts';
import {TheStart} from './theStart';

export const StartContext: FC<PropsWithChildren> = ({children}) => {
  const [start, dispatch] = useReducer(starts.reduce, starts.initial);
  const theStart = useMemo(() => ({start, dispatch}), [start]);
  return <TheStart.Provider value={theStart}>{children}</TheStart.Provider>;
};
