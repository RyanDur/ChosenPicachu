import {FC} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartItself} from '@pages/Demos/PartItself';
import {ThePart} from '@pages/Demos/the-part';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {DemoTopics, demoTab} from '@pages/Demos';
import {StillTableAbove} from './StillTableAbove';
import {TablePart, tableParts} from './part-pages';
import {WorldDial} from './WorldDial';
import {tablesBook} from './tables-book';
import {usePartsBeside} from './usePartsBeside';
import {StillTablePart} from './StillTablePart';
import {DesignAsk, FlowTableRecipe, StartWithTheNeed, StorySlices} from './Recipe';
import '../Tutorials.css';

const parts: Record<TablePart, FC> = {
  'the-need-and-its-clues': StartWithTheNeed,
  'the-sketch': DesignAsk,
  'the-slices': StorySlices,
  'the-still-table': StillTablePart,
  'the-live-table-and-the-store': FlowTableRecipe
};

const introductions: Record<TablePart, string> = {
  'the-need-and-its-clues': 'Before a design and before a story, someone tells us what gets in their way.',
  'the-sketch': 'Each need points to a piece of the design.',
  'the-slices': 'A story says what a person will be able to do, and why they want it.',
  'the-still-table': 'The first story, built all the way through.',
  'the-live-table-and-the-store': 'The second story, built all the way through.'
};

const opensTheTab = (part: TablePart): boolean => part === tableParts.inOrder[0];

const showsTheStillTableAbove = (part: TablePart): boolean => part === 'the-live-table-and-the-store';

export const PartPage: FC<{readonly part: TablePart}> = ({part}) => {
  const {name, ordinal} = tableParts.told(part);
  const Part = parts[part];
  const {previous, next} = usePartsBeside()(part);
  const place = `${demoTab.names[DemoTopics.tables]} · part ${ordinal} of ${tablesBook.inTheBook}`;
  return <ThePart value={{heading: name, headingId: `${part}-heading`, place, previous, next}}><PartSection>
    {opensTheTab(part) && <p className="paragraph">This tab is about how a feature gets built. We talk with a trader
      about their day, and they tell us what gets in their way. We find the needs in what they said, write a story from
      those needs, and build the story in pieces. After each piece we put the table in front of the trader again.</p>}
    <PartItself>
      <PartOpening><p className="paragraph">{introductions[part]}</p></PartOpening>
      <section className="part-demo tutorials">
        {showsTheStillTableAbove(part) && <><StillTableAbove/><WorldDial/></>}
        <Part/>
      </section>
      <PartFoot/>
    </PartItself>
  </PartSection></ThePart>;
};
