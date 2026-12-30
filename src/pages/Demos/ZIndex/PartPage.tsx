import {FC, ReactNode} from 'react';
import {PartSection, PartBody, CurrentPartContext, PartOpening} from '@pages/Demos/part';
import {PartFoot} from '@pages/Demos/part/PartFoot';
import {Neighbor, neighbors} from '@pages/Demos/part/neighbors';
import {demoTab, Tabs} from '@pages/Demos/tab';
import {useShownPart} from './useShownPart';
import {ZIndexPart, zIndexParts} from './partPages';
import {PaintOrderIntroduction, PaintOrderPart} from './paintOrderPart';
import {PositionExhibit} from './positionPart/PositionExhibit';
import {NestedContextExhibit} from './nestedContextPart/NestedContextExhibit';
import {ContextTriggersIntroduction, ContextTriggersPart} from './contextTriggersPart';
import {TopLayerIntroduction, TopLayerPart} from './topLayerPart';
import {ModalDialogExhibit} from './modalDialogPart/ModalDialogExhibit';
import {FixedBannerIntroduction, FixedBannerPart} from './fixedBannerPart';
import {PopoverFeaturesIntroduction, PopoverFeaturesPart} from './popoverFeaturesPart';
import {PositionIntroduction} from './positionPart';
import {NestedContextIntroduction} from './nestedContextPart';
import {ModalDialogIntroduction} from './modalDialogPart';

type PartWriting = {
  readonly introduction: ReactNode;
  readonly exhibitAndPassages: ReactNode;
};

const partWritings: Record<ZIndexPart, PartWriting> = {
  'why-third-is-on-top': {
    introduction: <PaintOrderIntroduction/>,
    exhibitAndPassages: <PaintOrderPart/>
  },
  'how-position-places-a-box': {
    introduction: <PositionIntroduction/>,
    exhibitAndPassages: <PositionExhibit/>
  },
  'why-9999-still-loses': {
    introduction: <NestedContextIntroduction/>,
    exhibitAndPassages: <NestedContextExhibit/>
  },
  'what-else-forms-a-stacking-context': {
    introduction: <ContextTriggersIntroduction/>,
    exhibitAndPassages: <ContextTriggersPart/>
  },
  'why-the-popover-wins': {
    introduction: <TopLayerIntroduction/>,
    exhibitAndPassages: <TopLayerPart/>
  },
  'a-modal-with-the-dialog-element': {
    introduction: <ModalDialogIntroduction/>,
    exhibitAndPassages: <ModalDialogExhibit/>
  },
  'why-a-fixed-banner-still-loses': {
    introduction: <FixedBannerIntroduction/>,
    exhibitAndPassages: <FixedBannerPart/>
  },
  'lets-build-this-feature': {
    introduction: <PopoverFeaturesIntroduction/>,
    exhibitAndPassages: <PopoverFeaturesPart/>
  }
};

export const PartPage: FC = () => useShownPart().whenShown(part => {
  const asNeighbor = (neighbor: ZIndexPart): Neighbor =>
    ({type: 'part', title: zIndexParts.numbered(neighbor), address: zIndexParts.addressOf(neighbor)});
  const before = neighbors.before(Tabs.zIndex, zIndexParts.previousOf(part).map(asNeighbor));
  const after = neighbors.after(Tabs.zIndex, zIndexParts.nextOf(part).map(asNeighbor));
  const {name, ordinal} = zIndexParts.overviewOf(part);
  const place = `${demoTab.names[Tabs.zIndex]} · part ${ordinal} of ${zIndexParts.inTheBook}`;
  return <CurrentPartContext value={{heading: name, headingId: `${part}-heading`, place, previous: before, next: after}}>
    <PartSection>
      <PartBody>
        <PartOpening>{partWritings[part].introduction}</PartOpening>
        <section className="part-demo">{partWritings[part].exhibitAndPassages}</section>
        <PartFoot/>
      </PartBody>
    </PartSection>
  </CurrentPartContext>;
});
