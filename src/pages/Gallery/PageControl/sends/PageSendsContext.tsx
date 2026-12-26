import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {pageSends} from './pageSends';
import {ThePageSends} from './thePageSends';

export const PageSendsContext: FC<PropsWithChildren> = ({children}) => {
  const [sends, dispatch] = useReducer(pageSends.reduce, pageSends.initial);
  const thePageSends = useMemo(() => ({sends, dispatch}), [sends]);
  return <ThePageSends.Provider value={thePageSends}>{children}</ThePageSends.Provider>;
};
