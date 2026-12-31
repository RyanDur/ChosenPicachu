import {Maybe} from '@ryandur/sand';
import {PartBook, partBook} from '@pages/Demos/part/partBook';
import {partPages} from '@pages/Demos/part/partPages';
import {Tabs} from '@pages/Demos/tab';
import {zIndexPartListings} from './zIndexPartListings';

export type ZIndexPart = keyof typeof zIndexPartListings;

type ZIndexParts = PartBook<ZIndexPart> & {readonly shownAt: (pathname: string) => Maybe<ZIndexPart>};

const groups = {
  html: 'The order HTML gives',
  usedTo: 'How we used to raise things',
  platform: 'What the platform gives now',
  applied: 'Apply it'
} as const;

const pages = partPages.of(Tabs.zIndex, zIndexPartListings);

const book = partBook.of<ZIndexPart>({
  tab: Tabs.zIndex,
  parts: {
    'why-third-is-on-top': {name: 'Why Third is on top', group: groups.html},
    'how-position-places-a-box': {name: 'How position places a box', group: groups.html},
    'why-9999-still-loses': {name: 'Why 9999 still loses', group: groups.html},
    'what-else-forms-a-stacking-context': {name: 'What else forms a stacking context', group: groups.html},
    'why-a-fixed-banner-still-loses': {name: 'Why a fixed banner still loses', group: groups.usedTo},
    'why-the-popover-wins': {name: 'Why the popover wins', group: groups.platform},
    'a-modal-with-the-dialog-element': {name: 'A modal with the dialog element', group: groups.platform},
    'lets-build-this-feature': {name: 'Let’s build this feature', group: groups.applied}
  },
  entryOf: pages.entryOf
});

export const zIndexParts: ZIndexParts = {...book, shownAt: pages.shownAt};
