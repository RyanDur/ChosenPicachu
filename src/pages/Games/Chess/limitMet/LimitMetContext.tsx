import {FC, PropsWithChildren, useMemo, useReducer} from 'react';
import {limitsMet} from './limitsMet';
import {TheLimitMet} from './theLimitMet';

export const LimitMetContext: FC<PropsWithChildren> = ({children}) => {
  const [limitMet, dispatch] = useReducer(limitsMet.reduce, limitsMet.initial);
  const theLimitMet = useMemo(() => ({limitMet, dispatch}), [limitMet]);
  return <TheLimitMet.Provider value={theLimitMet}>{children}</TheLimitMet.Provider>;
};
