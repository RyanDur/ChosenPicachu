import {FC, useId} from 'react';
import {usePartStory} from './usePartStory';
import '../../Tutorials.css';

export const TraderPreview: FC = () => {
  const headingId = useId();
  return usePartStory().shownToTheTraderDrawn(shown =>
    <section className="exhibit-telling" aria-labelledby={headingId}>
      <h3 id={headingId} className="kicker">What we put in front of the trader</h3>
      <p className="paragraph">{shown}</p>
    </section>);
};
