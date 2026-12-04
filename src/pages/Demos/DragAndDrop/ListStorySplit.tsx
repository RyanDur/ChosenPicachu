import {PartLink} from '@pages/Demos/ZIndexDemo';
import {FC} from 'react';
import {stations, storiesHeading} from '@pages/Demos/headings';

type SmallerStory = [story: string, ordinal: number];

const smallerStories: SmallerStory[] = [
  ['The user can arrange the list by hand', 3],
  ['The user can arrange the list from the keyboard', 3]
];

export const ListStorySplit: FC = () =>
  <section className="phase card rounded-corners lifted" aria-labelledby={storiesHeading.id}>
    <h3 id={storiesHeading.id} className="phase-title title">{storiesHeading.title}</h3>
    <p className="paragraph pretty-wrapped muted-ink">
      Once the need is heard and the design has answered shape, I split the work into stories. Each is
      a <a className="signpost"
        href="https://initialcapacity.io/insights/user-story"
        target="_blank"
        rel="noreferrer">user story</a>, a card, a conversation and a confirmation, as taught in the z-index
      part <PartLink part="lets-build-this-feature"/>. The whole of it reads as one:
    </p>
    <hgroup className="story arriving card rounded-corners lifted">
      <h4 className="can paragraph bold">The user can keep the list in the order they mean</h4>
      <p className="so-that paragraph italic muted-ink">so that what belongs above sits above</p>
    </hgroup>
    <p className="paragraph pretty-wrapped muted-ink">I cut it into two thin stories, the same reorder each time.
      One moves the order by pointer, on the platform’s own drag and drop. The other moves the order directly, from
      the keyboard. Both are cards in the last station, and each opens into its build.</p>
    <ul className="smaller-stories" aria-label="the smaller stories">
      {smallerStories.map(([story, ordinal]) =>
        <li className="italic muted-ink" key={story}>
          <span>{story}</span>
          <a className="story-ordinal signpost caption upright" href={`#${stations.idOf(ordinal)}`}>station {ordinal}</a>
        </li>)}
    </ul>
  </section>;
