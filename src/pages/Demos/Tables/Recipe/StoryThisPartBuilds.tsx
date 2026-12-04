import {FC, useId} from 'react';
import {useStoryThisPartBuilds} from './useStoryThisPartBuilds';
import {kickerLook} from './kickerLook';
import {SoThat} from './SoThat';
import {TraderSaid} from './TraderSaid';
import './TablesStories.css';

export const StoryThisPartBuilds: FC = () => {
  const headingId = useId();
  return useStoryThisPartBuilds().drawn(({can, soThat, said}) => <section className="story-card card rounded-corners lifted" aria-labelledby={headingId}>
    <h3 id={headingId} className={kickerLook}>The story this part builds</h3>
    <p className="paragraph bold">{can}</p>
    <SoThat>{soThat}</SoThat>
    <TraderSaid>{said}</TraderSaid>
  </section>);
};
