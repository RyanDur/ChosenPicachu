import {FC, useId} from 'react';
import {kickerLook} from './kickerLook';
import {useStoryThisPartBuilds} from './useStoryThisPartBuilds';
import './TablesStories.css';

export const HowWeWillKnow: FC = () => {
  const headingId = useId();
  return useStoryThisPartBuilds().examplesDrawn(examples => <section className="exhibit-telling" aria-labelledby={headingId}>
    <h3 id={headingId} className={kickerLook}>How we will know it is done</h3>
    <p className="paragraph">Before we build, we ask the trader how we will know this story is done, and write down a
      few examples we can check.</p>
    <ol className="exhibit-telling">
      {examples.map(({context, action, outcome}) => <li key={context} className="story-example">
        <p className="paragraph"><strong className="bold">Given</strong> {context}</p>
        <p className="paragraph"><strong className="bold">When</strong> {action}</p>
        <p className="paragraph"><strong className="bold">Then</strong> {outcome}</p>
      </li>)}
    </ol>
  </section>);
};
