import {FC, useId} from 'react';
import {DemoLink} from '@pages/Demos/DemoLink';
import {Exercise} from '../../Recipe';
import {TablePart, tableParts} from '../part-pages';
import {tableTutorials, Tutorial} from '../tutorial-pages';
import './TablesStories.css';

type Story = {
  can: string;
  soThat: string;
  said: string;
  ordinal: number;
  builtAt: string;
};

const builtInPart = (part: TablePart): Pick<Story, 'ordinal' | 'builtAt'> =>
  ({ordinal: tableParts.told(part).ordinal, builtAt: tableParts.addressOf(part)});

const builtInTutorial = (tutorial: Tutorial): Pick<Story, 'ordinal' | 'builtAt'> =>
  ({ordinal: tableTutorials.ordinalOf(tutorial), builtAt: tableTutorials.addressOf(tutorial)});

const stories: Story[] = [
  {
    can: 'The trader can read the market in a table',
    soThat: 'so that the measures they compare for each lookback, the period they look back over, are in one place.',
    said: 'always comparing the same few things',
    ...builtInPart('the-still-table')
  },
  {
    can: 'The trader can watch the market live, one lookback beside another',
    soThat: 'so that the numbers stay current without a single refresh.',
    said: 'the numbers are old',
    ...builtInPart('the-live-table-and-the-store')
  },
  {
    can: 'The trader can move a column',
    soThat: 'so that the measures they compare sit beside each other.',
    said: 'never next to each other',
    ...builtInTutorial('column')
  },
  {
    can: 'The trader can move a row',
    soThat: 'so that the lookbacks they watch closest sit on top.',
    said: 'on top without hunting for it',
    ...builtInTutorial('row')
  },
  {
    can: 'The trader can sort the lookbacks by any measure, or take the order back',
    soThat: 'so that the table ranks itself, and the trader still outranks it.',
    said: 'changes through the day',
    ...builtInTutorial('menu')
  },
  {
    can: 'The trader can widen a column',
    soThat: 'so that what they read most gets the room, and the table keeps its shape.',
    said: 'can’t read them to the cent',
    ...builtInTutorial('resize')
  }
];

const kickerLook = 'caption uppercase muted-ink';

const ordinals = stories.map(({ordinal}) => ordinal);
const partsBuildingThem = `${Math.min(...ordinals)} to ${Math.max(...ordinals)}`;

export const TablesStories: FC = () => {
  const storyId = useId();
  return <>
    <p className="sub-title">A story is short on purpose. It holds one thing the trader will be able to do and the
      reason they want it, and it reminds us to keep talking with them while we build. We write one story for the whole
      feature first.</p>
    <section className="whole-story" aria-labelledby={storyId}>
      <h3 id={storyId} className={kickerLook}>The story</h3>
      <p className="sub-title">The trader can watch the live market over the lookbacks they arrange, so that what they
        compare sits side by side, and what matters most sits on top.</p>
    </section>
    <p className="paragraph">That is too much to build and show the trader in one go, so we slice it into six smaller
      stories. Each story is one thing the trader can do when it is finished, built all the way through: its HTML, its
      CSS and its script. Parts {partsBuildingThem} of this tab build them, one story to a part.</p>
    <ol className="story-cards" aria-label="the stories">
      {stories.map(({can, soThat, said, ordinal, builtAt}, index) =>
        <li key={can} className="story-card card rounded-corners lifted">
          <hgroup className="story-title">
            <p className={kickerLook}>Story {index + 1}</p>
            <h4 className="large-body bold">{can}</h4>
          </hgroup>
          <p className="paragraph">{soThat}</p>
          <p className="paragraph"><span className="muted-ink">The trader said:</span> <em className="italic">“{said}”</em></p>
          <DemoLink className="paragraph reachable" to={builtAt}>Part {ordinal} builds this story</DemoLink>
        </li>)}
    </ol>
    <p className="paragraph">Stories 4 and 5 answer the same need: what matters most on top. One puts it there by
      hand, the other by a number, and the trader can use either without the other.</p>
    <p className="paragraph">Each story ends the same way. We put the table in front of the trader, and what they say
      confirms the story or changes the next one. Each time we also check it against one more thing they
      said: <em className="italic">“when I change something, I don’t want to wait for it.”</em></p>
    <Exercise>If you want the exercise, stop here and build the story yourself first. The table that
      parts {partsBuildingThem} build is my interpretation of it, and each story above names the part that builds it.
      Read those to see how I built it, or to compare it with yours. They link to MDN, Mozilla’s web reference, if you
      want more.</Exercise>
  </>;
};
