import {FC, PropsWithChildren, useId} from 'react';
import {kickerLook} from './kickerLook';

export const WhatWePutInFrontOfTheTrader: FC<PropsWithChildren> = ({children}) => {
  const headingId = useId();
  return <section className="exhibit-telling" aria-labelledby={headingId}>
    <h3 id={headingId} className={kickerLook}>What we put in front of the trader</h3>
    <p className="paragraph">{children}</p>
  </section>;
};
