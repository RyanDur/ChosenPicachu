import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {pageSends} from './pageSends';
import {ThePageSends} from './thePageSends';

export const PageSendsContext: FC<PropsWithChildren> = ({children}) => {
  const [last, dispatch] = useReducer(pageSends.reduce, pageSends.initial);
  const thePageSends = useMemo(() => ({last, dispatch}), [last]);
  return <ThePageSends.Provider value={thePageSends}>{children}</ThePageSends.Provider>;
};
