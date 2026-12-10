import {FC, useId} from 'react';
import {kickerLook} from './kickerLook';
import {useStoryThisPartBuilds} from './useStoryThisPartBuilds';
import '../../Tutorials.css';

export const WhatWePutInFrontOfTheTrader: FC = () => {
  const headingId = useId();
  return useStoryThisPartBuilds().shownToTheTraderDrawn(shown =>
    <section className="exhibit-telling" aria-labelledby={headingId}>
      <h3 id={headingId} className={kickerLook}>What we put in front of the trader</h3>
      <p className="paragraph">{shown}</p>
    </section>);
};
