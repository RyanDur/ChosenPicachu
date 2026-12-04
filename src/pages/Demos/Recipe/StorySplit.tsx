import {PartLink} from '@pages/Demos/ZIndexDemo';
import {FC, ReactNode} from 'react';
import {stations, storiesHeading} from '@pages/Demos/headings';

type SmallerStory = [story: string, ordinal: number];

export const StorySplit: FC<{can: string; soThat: string; howItSplits: ReactNode; smallerStories: SmallerStory[]}> =
  ({can, soThat, howItSplits, smallerStories}) =>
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
        <h4 className="can paragraph bold">{can}</h4>
        <p className="so-that paragraph italic muted-ink">{soThat}</p>
      </hgroup>
      <p className="paragraph pretty-wrapped muted-ink">{howItSplits}</p>
      <ul className="smaller-stories" aria-label="the smaller stories">
        {smallerStories.map(([story, ordinal]) =>
          <li className="italic muted-ink" key={story}>
            <span>{story}</span>
            <a className="story-ordinal signpost caption upright" href={`#${stations.idOf(ordinal)}`}>station {ordinal}</a>
          </li>)}
      </ul>
    </section>;
