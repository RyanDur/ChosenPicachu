import {FC, PropsWithChildren, useState} from 'react';
import {hydration} from '@components';
import {pageAheadOfTime} from './pageAheadOfTime';

export const PageBuiltAheadOfTime: FC<PropsWithChildren> = ({children}) => {
  const [isTakenOver, setTakenOver] = useState(false);
  return <hydration.Taken.Provider value={isTakenOver}>
    {children}
    <button type="button" onClick={() => setTakenOver(true)}>{pageAheadOfTime.asked}</button>
  </hydration.Taken.Provider>;
};
