import {FC, ReactNode} from 'react';
import {PartSection, PartBody, CurrentPartContext, PartOpening} from '@pages/Demos/part';
import {PartFoot} from '@pages/Demos/part/PartFoot';
import {Neighbor, neighbors} from '@pages/Demos/part/neighbors';
import {places} from '@navigation/searchParams';
import {demoTab, Tabs} from '@pages/Demos/tab';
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
  readonly exhibitAndPassages: ReactNode;
  readonly offersTheFoldDials: boolean;
};

const partContents: Record<AccordionPart, PartContents> = {
  'a-box-remembers-the-fold': {
    introduction: <RememberedFoldIntroduction/>,
    exhibitAndPassages: <RememberedFoldPart/>,
    offersTheFoldDials: true
  },
  'the-max-height-guess': {
    introduction: <MaxHeightGuessIntroduction/>,
    exhibitAndPassages: <MaxHeightGuessPart/>,
    offersTheFoldDials: false
  },
  'the-measured-height': {
    introduction: <MeasuredHeightIntroduction/>,
    exhibitAndPassages: <MeasuredHeightPart/>,
    offersTheFoldDials: true
  },
  'what-the-platform-gives-now': {
    introduction: <PlatformIntroduction/>,
    exhibitAndPassages: <PlatformPart/>,
    offersTheFoldDials: true
  },
  'how-a-sliding-fold-moves': {
    introduction: <SlidingFoldIntroduction/>,
    exhibitAndPassages: <SlidingFoldPart/>,
    offersTheFoldDials: true
  }
};

export const PartPage: FC = () => useShownPart().whenShown(part => {
  const asNeighbor = (neighbor: BookPart): Neighbor =>
    ({type: 'part', title: accordionParts.numbered(neighbor), address: places.address(accordionParts.whereIs(neighbor))});
  const {name, ordinal} = accordionParts.told(part);
  const before = neighbors.before(Tabs.accordions, accordionParts.previousOf(part).map(asNeighbor));
  const after = neighbors.after(Tabs.accordions, accordionParts.nextOf(part).map(asNeighbor));
  const place = `${demoTab.names[Tabs.accordions]} · part ${ordinal} of ${accordionParts.inTheBook}`;
  const {introduction, exhibitAndPassages, offersTheFoldDials} = partContents[part];
  return <CurrentPartContext value={{heading: name, headingId: `${part}-heading`, place, previous: before, next: after}}>
    <PartSection>
      <PartBody>
        <PartOpening>{introduction}</PartOpening>
        {offersTheFoldDials && <ul>
          <FoldTypeDial/>
          <FoldMotionDial/>
        </ul>}
        <section className="part-demo">{exhibitAndPassages}</section>
        <PartFoot/>
      </PartBody>
    </PartSection>
  </CurrentPartContext>;
});
