import {FC, PropsWithChildren, useState} from 'react';
import {HydrationContext} from '@components';
import {pageAheadOfTime} from './pageAheadOfTime';

export const PageBuiltAheadOfTime: FC<PropsWithChildren> = ({children}) => {
  const [isTakenOver, setTakenOver] = useState(false);
  return <HydrationContext.Provider value={isTakenOver}>
    {children}
    <button type="button" onClick={() => setTakenOver(true)}>{pageAheadOfTime.asked}</button>
  </HydrationContext.Provider>;
};
