import {FC, PropsWithChildren, useState} from 'react';
import {HydrationContext} from '@components';
import {pageTakeover} from './pageTakeover';

export const PrerenderedPage: FC<PropsWithChildren> = ({children}) => {
  const [isTakenOver, setTakenOver] = useState(false);
  return <HydrationContext.Provider value={isTakenOver}>
    {children}
    <button type="button" onClick={() => setTakenOver(true)}>{pageTakeover.buttonName}</button>
  </HydrationContext.Provider>;
};
