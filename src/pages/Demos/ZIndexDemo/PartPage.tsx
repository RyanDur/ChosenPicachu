import {FC, ReactNode} from 'react';
import {classes} from '@components';
import {PartSection, PartBody, CurrentPartContext, PartOpening} from '@pages/Demos/part';
import {PartFoot} from '@pages/Demos/part/PartFoot';
import {Neighbor, neighbors} from '@pages/Demos/part/neighbors';
import {demoTab, Tabs} from '@pages/Demos/tab';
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

const partLook: Partial<Record<ZIndexPart, string>> = {'lets-build-this-feature': 'start-aligned'};

export const PartPage: FC = () => useShownPart().whenShown(part => {
  const asNeighbor = (neighbor: ZIndexPart): Neighbor =>
    ({type: 'part', title: zIndexParts.numbered(neighbor), address: zIndexParts.addressOf(neighbor)});
  const before = neighbors.before(Tabs.zIndex, zIndexParts.previousOf(part).map(asNeighbor));
  const after = neighbors.after(Tabs.zIndex, zIndexParts.nextOf(part).map(asNeighbor));
  const {name, ordinal} = zIndexParts.told(part);
  const place = `${demoTab.names[Tabs.zIndex]} · part ${ordinal} of ${zIndexParts.inTheBook}`;
  return <CurrentPartContext value={{heading: name, headingId: `${part}-heading`, place, previous: before, next: after}}>
    <PartSection>
      <PartBody>
        <PartOpening>{partWritings[part].introduction}</PartOpening>
        <section className={classes.of('part-demo', partLook[part])}>{partWritings[part].exhibitAndPassages}</section>
        <PartFoot/>
      </PartBody>
    </PartSection>
  </CurrentPartContext>;
});
