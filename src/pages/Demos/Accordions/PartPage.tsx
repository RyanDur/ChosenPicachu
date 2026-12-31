import {FC, ReactNode} from 'react';
import {PartSection, PartBody, CurrentPartContext, PartOpening} from '@pages/Demos/part';
import {PartFoot} from '@pages/Demos/part/PartFoot';
import {useShownPart} from './useShownPart';
import {AccordionPart, accordionParts} from './partPages';
import {MaxHeightGuessIntroduction, MaxHeightGuessPart} from './maxHeightGuessPart';
import {MeasuredHeightIntroduction, MeasuredHeightPart} from './measuredHeightPart';
import {PlatformIntroduction, PlatformPart} from './platformPart';
import {SlidingFoldIntroduction, SlidingFoldPart} from './slidingFoldPart';
import {RememberedFoldIntroduction, RememberedFoldPart} from './rememberedFoldPart';
import {FoldMotionDial, FoldTypeDial} from './foldDials';

type PartContents = {
  readonly introduction: ReactNode;
  readonly exhibitAndPassages: ReactNode;
  readonly offersFoldDials: boolean;
};

const partContents: Record<AccordionPart, PartContents> = {
  'a-box-remembers-the-fold': {
    introduction: <RememberedFoldIntroduction/>,
    exhibitAndPassages: <RememberedFoldPart/>,
    offersFoldDials: true
  },
  'the-max-height-guess': {
    introduction: <MaxHeightGuessIntroduction/>,
    exhibitAndPassages: <MaxHeightGuessPart/>,
    offersFoldDials: false
  },
  'the-measured-height': {
    introduction: <MeasuredHeightIntroduction/>,
    exhibitAndPassages: <MeasuredHeightPart/>,
    offersFoldDials: true
  },
  'what-the-platform-gives-now': {
    introduction: <PlatformIntroduction/>,
    exhibitAndPassages: <PlatformPart/>,
    offersFoldDials: true
  },
  'how-a-sliding-fold-moves': {
    introduction: <SlidingFoldIntroduction/>,
    exhibitAndPassages: <SlidingFoldPart/>,
    offersFoldDials: true
  }
};

export const PartPage: FC = () => useShownPart().whenShown(part => {
  const {introduction, exhibitAndPassages, offersFoldDials} = partContents[part];
  return <CurrentPartContext value={accordionParts.currentPart(part)}>
    <PartSection>
      <PartBody>
        <PartOpening>{introduction}</PartOpening>
        {offersFoldDials && <ul>
          <FoldTypeDial/>
          <FoldMotionDial/>
        </ul>}
        <section className="part-demo">{exhibitAndPassages}</section>
        <PartFoot/>
      </PartBody>
    </PartSection>
  </CurrentPartContext>;
});
