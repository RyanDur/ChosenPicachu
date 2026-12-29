import {FC, ReactNode} from 'react';
import {classes} from '@components';
import {PartSection} from '@pages/Demos/PartSection';
import {PartBody} from '@pages/Demos/PartBody';
import {CurrentPartContext} from '@pages/Demos/currentPartContext';
import {PartOpening} from '@pages/Demos/PartOpening';
import {Neighbor, PartFoot} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/bookEnds';
import {demoTab, DemoTopics} from '@pages/Demos';
import {useShownPart} from './useShownPart';
import {ZIndexPart, zIndexParts} from './partPages';
import {PaintOrderPart} from './PaintOrderPart';
import {PositionExhibit} from './PositionExhibit';
import {NestedContextExhibit} from './NestedContextExhibit';
import {ContextTriggersPart} from './ContextTriggersPart';
import {TopLayerPart} from './TopLayerPart';
import {ModalDialogExhibit} from './ModalDialogExhibit';
import {FixedBannerPart} from './FixedBannerPart';
import {PopoverFeaturesPart} from './PopoverFeaturesPart';
import {PaintOrderIntroduction} from './PaintOrderIntroduction';
import {PositionIntroduction} from './PositionIntroduction';
import {NestedContextIntroduction} from './NestedContextIntroduction';
import {ContextTriggersIntroduction} from './ContextTriggersIntroduction';
import {TopLayerIntroduction} from './TopLayerIntroduction';
import {ModalDialogIntroduction} from './ModalDialogIntroduction';
import {FixedBannerIntroduction} from './FixedBannerIntroduction';
import {PopoverFeaturesIntroduction} from './PopoverFeaturesIntroduction';

type PartWriting = {
  readonly introduction: ReactNode;
  readonly exhibitAndRuns: ReactNode;
};

const partWritings: Record<ZIndexPart, PartWriting> = {
  'why-third-is-on-top': {
    introduction: <PaintOrderIntroduction/>,
    exhibitAndRuns: <PaintOrderPart/>
  },
  'how-position-places-a-box': {
    introduction: <PositionIntroduction/>,
    exhibitAndRuns: <PositionExhibit/>
  },
  'why-9999-still-loses': {
    introduction: <NestedContextIntroduction/>,
    exhibitAndRuns: <NestedContextExhibit/>
  },
  'what-else-forms-a-stacking-context': {
    introduction: <ContextTriggersIntroduction/>,
    exhibitAndRuns: <ContextTriggersPart/>
  },
  'why-the-popover-wins': {
    introduction: <TopLayerIntroduction/>,
    exhibitAndRuns: <TopLayerPart/>
  },
  'a-modal-with-the-dialog-element': {
    introduction: <ModalDialogIntroduction/>,
    exhibitAndRuns: <ModalDialogExhibit/>
  },
  'why-a-fixed-banner-still-loses': {
    introduction: <FixedBannerIntroduction/>,
    exhibitAndRuns: <FixedBannerPart/>
  },
  'lets-build-this-feature': {
    introduction: <PopoverFeaturesIntroduction/>,
    exhibitAndRuns: <PopoverFeaturesPart/>
  }
};

const partWears: Partial<Record<ZIndexPart, string>> = {'lets-build-this-feature': 'tutorials'};

export const PartPage: FC = () => useShownPart().whenShown(part => {
  const asNeighbor = (neighbor: ZIndexPart): Neighbor =>
    ({type: 'part', title: zIndexParts.numbered(neighbor), address: zIndexParts.addressOf(neighbor)});
  const behind = bookEnds.behind(DemoTopics.zIndex, zIndexParts.previousOf(part).map(asNeighbor));
  const onward = bookEnds.onward(DemoTopics.zIndex, zIndexParts.nextOf(part).map(asNeighbor));
  const {name, ordinal} = zIndexParts.told(part);
  const place = `${demoTab.names[DemoTopics.zIndex]} · part ${ordinal} of ${zIndexParts.inTheBook}`;
  return <CurrentPartContext value={{heading: name, headingId: `${part}-heading`, place, previous: behind, next: onward}}>
    <PartSection>
      <PartBody>
        <PartOpening>{partWritings[part].introduction}</PartOpening>
        <section className={classes.of('part-demo', partWears[part])}>{partWritings[part].exhibitAndRuns}</section>
        <PartFoot/>
      </PartBody>
    </PartSection>
  </CurrentPartContext>;
});
