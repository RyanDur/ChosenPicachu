import {FC, ReactElement, ReactNode} from 'react';
import {matchOn} from '@ryandur/sand';
import {PartSection, PartBody, CurrentPartContext, PartOpening} from '@pages/Demos/part';
import {PartFoot} from '@pages/Demos/part/PartFoot';
import {Tabs, demoTab} from '@pages/Demos/tab';
import {PartTermLink} from '@pages/Demos/ZIndex/partLinks';
import {TablePart, tableParts, tablesBook, tablesBookNeighbors} from '../partPages';
import {StillTablePart} from '../stillTablePart';
import {LiveTablePart} from '../liveTablePart';
import {TablesStories} from '../stories';
import {TableDesign} from './TableDesign';
import {TraderNeed} from './TraderNeed';
import '../../PartPage.css';
import {useShownTablePart} from './useShownTablePart';

const matchPart = matchOn([...tableParts.inOrder]);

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
  const {name, ordinal} = tableParts.overviewOf(part);
  const {previous, next} = tablesBookNeighbors.of(part);
  const place = `${demoTab.names[Tabs.tables]} · part ${ordinal} of ${tablesBook.partCount}`;
  const headingId = tableParts.headingIdOf(part);
  return <CurrentPartContext value={{heading: name, headingId, place, previous, next}}><PartSection>
    {opensTheTab(part) && <p className="paragraph">This tab is about how a feature gets built. We talk with a trader
      about their day, and they tell us what gets in their way. We find the needs in what they said, write a story from
      those needs, and build the story in pieces. After each piece we put the table in front of the trader again.</p>}
    <PartBody>
      <PartOpening><p className="paragraph">{introductions[part]}</p></PartOpening>
      <section className="part-demo">
        {matchPart(part, {
          'the-need-and-its-clues': (): ReactElement => <TraderNeed/>,
          'the-sketch': (): ReactElement => <TableDesign/>,
          'the-slices': (): ReactElement => <TablesStories/>,
          'the-still-table': (): ReactElement => <StillTablePart/>,
          'the-live-table-and-the-store': (): ReactElement => <LiveTablePart/>
        }).orNull()}
      </section>
      <PartFoot/>
    </PartBody>
  </PartSection></CurrentPartContext>;
};
