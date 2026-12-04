import {FC, useId} from 'react';
import {useStoryThisPartBuilds} from './useStoryThisPartBuilds';
import {kickerLook} from './kickerLook';
import {SoThat} from './SoThat';
import {TraderSaid} from './TraderSaid';
import './TablesStories.css';

export const StoryThisPartBuilds: FC = () => {
  const headingId = useId();
  return useStoryThisPartBuilds().drawn(({can, soThat, said}) => <section className="story-card card rounded-corners lifted" aria-labelledby={headingId}>
    <hgroup className="story-title">
      <p id={headingId} className={kickerLook}>The story this part builds</p>
      <h3 className="large-body bold">{can}</h3>
    </hgroup>
    <SoThat>{soThat}</SoThat>
    <TraderSaid>{said}</TraderSaid>
  </section>);
};
