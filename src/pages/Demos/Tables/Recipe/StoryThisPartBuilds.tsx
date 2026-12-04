import {FC, useId} from 'react';
import {tableStories} from './table-stories';
import './TablesStories.css';

export const StoryThisPartBuilds: FC<{readonly story: keyof typeof tableStories}> = ({story}) => {
  const headingId = useId();
  const {can, soThat, said} = tableStories[story];
  return <section className="story-card card rounded-corners lifted" aria-labelledby={headingId}>
    <h3 id={headingId} className="caption uppercase muted-ink">The story this part builds</h3>
    <p className="paragraph bold">{can}</p>
    <p className="paragraph">so that {soThat}.</p>
    <p className="paragraph"><span className="muted-ink">The trader said:</span> <em className="italic">“{said}”</em></p>
  </section>;
};
