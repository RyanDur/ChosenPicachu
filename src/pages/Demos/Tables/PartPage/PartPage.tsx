import {FC, ReactNode} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartBody} from '@pages/Demos/PartBody';
import {CurrentPartContext} from '@pages/Demos/currentPartContext';
import {PartOpening} from '@pages/Demos/PartOpening';
import {PartFoot} from '@pages/Demos/PartFoot';
import {DemoTopics, demoTab} from '@pages/Demos';
import {PartTermLink} from '@pages/Demos/ZIndexDemo';
import {TablePart, tableParts} from '../partPages';
import {tablesBook} from '../tablesBook';
import {tablesBookNeighbors} from '../tablesBookNeighbors';
import {StillTablePart} from '../stillTablePart';
import {LiveTablePart} from '../LiveTablePart';
import {TablesStories} from '../recipe';
import {DesignAsk} from '../recipe/DesignAsk';
import {TraderNeed} from '../recipe/TraderNeed';
import '../../Tutorials.css';
import {useShownTablePart} from './useShownTablePart';

const parts: Record<TablePart, FC> = {
  'the-need-and-its-clues': TraderNeed,
  'the-sketch': DesignAsk,
  'the-slices': TablesStories,
  'the-still-table': StillTablePart,
  'the-live-table-and-the-store': LiveTablePart
};

const introductions: Record<TablePart, ReactNode> = {
  'the-need-and-its-clues': 'Before a design and before a story, someone tells us what gets in their way.',
  'the-sketch': 'Each need points to a piece of the design.',
  'the-slices': <>A <PartTermLink part="lets-build-this-feature">story</PartTermLink> says what a person will be able
    to do, and why they want it.</>,
  'the-still-table': 'The first story, built all the way through.',
  'the-live-table-and-the-store': 'The second story, built all the way through.'
};

const opensTheTab = (part: TablePart): boolean => part === tableParts.inOrder[0];

export const PartPage: FC = () => {
  const part = useShownTablePart();
  const {name, ordinal} = tableParts.told(part);
  const Part = parts[part];
  const {previous, next} = tablesBookNeighbors.of(part);
  const place = `${demoTab.names[DemoTopics.tables]} · part ${ordinal} of ${tablesBook.inTheBook}`;
  const headingId = tableParts.headingIdOf(part);
  return <CurrentPartContext value={{heading: name, headingId, place, previous, next}}><PartSection>
    {opensTheTab(part) && <p className="paragraph">This tab is about how a feature gets built. We talk with a trader
      about their day, and they tell us what gets in their way. We find the needs in what they said, write a story from
      those needs, and build the story in pieces. After each piece we put the table in front of the trader again.</p>}
    <PartBody>
      <PartOpening><p className="paragraph">{introductions[part]}</p></PartOpening>
      <section className="part-demo tutorials">
        <Part/>
      </section>
      <PartFoot/>
    </PartBody>
  </PartSection></CurrentPartContext>;
};
