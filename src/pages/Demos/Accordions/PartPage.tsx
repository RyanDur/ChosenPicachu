import {FC, ReactNode} from 'react';
import {PartSection} from '@pages/Demos/PartSection';
import {PartBody} from '@pages/Demos/PartBody';
import {CurrentPartContext} from '@pages/Demos/currentPartContext';
import {PartOpening} from '@pages/Demos/PartOpening';
import {Neighbor, PartFoot} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/bookEnds';
import {places} from '@navigation/searchParams';
import {demoTab, DemoTopics} from '@pages/Demos';
import {useShownPart} from './useShownPart';
import {AccordionPart, accordionParts, BookPart} from './partPages';
import {MaxHeightGuessPart} from './MaxHeightGuessPart';
import {MeasuredHeightPart} from './MeasuredHeightPart';
import {PlatformPart} from './PlatformPart';
import {SlidingFoldPart} from './SlidingFoldPart';
import {RememberedFoldPart} from './RememberedFoldPart';
import {FoldMotionDial} from './FoldMotionDial';
import {FoldTypeDial} from './FoldTypeDial';
import {RememberedFoldIntroduction} from './RememberedFoldIntroduction';
import {MaxHeightGuessIntroduction} from './MaxHeightGuessIntroduction';
import {MeasuredHeightIntroduction} from './MeasuredHeightIntroduction';
import {PlatformIntroduction} from './PlatformIntroduction';
import {SlidingFoldIntroduction} from './SlidingFoldIntroduction';

type PartContents = {
  readonly introduction: ReactNode;
  readonly exhibitAndRuns: ReactNode;
  readonly offersTheFoldDials: boolean;
};

const partContents: Record<AccordionPart, PartContents> = {
  'a-box-remembers-the-fold': {
    introduction: <RememberedFoldIntroduction/>,
    exhibitAndRuns: <RememberedFoldPart/>,
    offersTheFoldDials: true
  },
  'the-max-height-guess': {
    introduction: <MaxHeightGuessIntroduction/>,
    exhibitAndRuns: <MaxHeightGuessPart/>,
    offersTheFoldDials: false
  },
  'the-measured-height': {
    introduction: <MeasuredHeightIntroduction/>,
    exhibitAndRuns: <MeasuredHeightPart/>,
    offersTheFoldDials: true
  },
  'what-the-platform-gives-now': {
    introduction: <PlatformIntroduction/>,
    exhibitAndRuns: <PlatformPart/>,
    offersTheFoldDials: true
  },
  'how-a-sliding-fold-moves': {
    introduction: <SlidingFoldIntroduction/>,
    exhibitAndRuns: <SlidingFoldPart/>,
    offersTheFoldDials: true
  }
};

export const PartPage: FC = () => useShownPart().whenShown(part => {
  const asNeighbor = (neighbor: BookPart): Neighbor =>
    ({type: 'part', title: accordionParts.numbered(neighbor), address: places.address(accordionParts.whereIs(neighbor))});
  const {name, ordinal} = accordionParts.told(part);
  const behind = bookEnds.behind(DemoTopics.accordions, accordionParts.previousOf(part).map(asNeighbor));
  const onward = bookEnds.onward(DemoTopics.accordions, accordionParts.nextOf(part).map(asNeighbor));
  const place = `${demoTab.names[DemoTopics.accordions]} · part ${ordinal} of ${accordionParts.inTheBook}`;
  const {introduction, exhibitAndRuns, offersTheFoldDials} = partContents[part];
  return <CurrentPartContext value={{heading: name, headingId: `${part}-heading`, place, previous: behind, next: onward}}>
    <PartSection>
      <PartBody>
        <PartOpening>{introduction}</PartOpening>
        {offersTheFoldDials && <ul>
          <FoldTypeDial/>
          <FoldMotionDial/>
        </ul>}
        <section className="part-demo">{exhibitAndRuns}</section>
        <PartFoot/>
      </PartBody>
    </PartSection>
  </CurrentPartContext>;
});
