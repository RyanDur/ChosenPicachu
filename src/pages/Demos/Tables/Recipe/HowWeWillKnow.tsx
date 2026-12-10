import {FC, useId} from 'react';
import {PartTermLink} from '@pages/Demos/ZIndexDemo';
import {kickerLook} from './kickerLook';
import {useStoryThisPartBuilds} from './useStoryThisPartBuilds';
import '../../Tutorials.css';
import './TablesStories.css';

export const HowWeWillKnow: FC = () => {
  const headingId = useId();
  return useStoryThisPartBuilds().examplesDrawn(examples => <section className="exhibit-telling" aria-labelledby={headingId}>
    <h3 id={headingId} className={kickerLook}>How we will know it is done</h3>
    <p className="paragraph">Before we build, we ask the trader how we will know this story is done, and write down a
      few <PartTermLink part="lets-build-this-feature">examples</PartTermLink> we can check.</p>
    <ol className="exhibit-telling">
      {examples.map(({context, action, outcome}) => <li key={`${context} ${action}`} className="story-example">
        <p className="paragraph"><strong className="bold">Given</strong> {context}</p>
        <p className="paragraph"><strong className="bold">When</strong> {action}</p>
        <p className="paragraph"><strong className="bold">Then</strong> {outcome}</p>
      </li>)}
    </ol>
  </section>);
};
