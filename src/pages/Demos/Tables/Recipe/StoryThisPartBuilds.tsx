import {FC, useId} from 'react';
import {useStoryThisPartBuilds} from './useStoryThisPartBuilds';
import {kickerLook} from './kickerLook';
import {storyLines} from './story-lines';
import {traderSaidLook} from './traderSaidLook';
import './TablesStories.css';

export const StoryThisPartBuilds: FC = () => {
  const storyThisPartBuilds = useStoryThisPartBuilds();
  const storyCardName = storyThisPartBuilds.linkedIdOr(useId());
  return storyThisPartBuilds.drawn(({can, soThat, said}) => <section className="story-card card rounded-corners lifted" aria-labelledby={storyCardName}
    tabIndex={-1}>
    <hgroup className="story-title">
      <p className={kickerLook}>The story this part builds</p>
      <h3 id={storyCardName} className="large-body bold">{can}</h3>
    </hgroup>
    <p className="paragraph">{storyLines.soThat} {soThat}.</p>
    <p className="paragraph"><span className={traderSaidLook}>{storyLines.traderSaid}</span> <em
      className="italic">“{said}”</em></p>
  </section>);
};
