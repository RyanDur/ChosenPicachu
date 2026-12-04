import {FC, PropsWithChildren, useId} from 'react';

export const WhatWePutInFrontOfTheTrader: FC<PropsWithChildren> = ({children}) => {
  const headingId = useId();
  return <section className="exhibit-telling" aria-labelledby={headingId}>
    <h3 id={headingId} className="caption uppercase muted-ink">What we put in front of the trader</h3>
    <p className="paragraph">{children}</p>
  </section>;
};
