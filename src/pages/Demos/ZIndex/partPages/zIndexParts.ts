import {Maybe, maybe} from '@ryandur/sand';
import {PartBook, partBook} from '@pages/Demos/part/partBook';
import {Tabs, demoTab} from '@pages/Demos/tab';
import {zIndexPartListings} from './zIndexPartListings';

export type ZIndexPart = keyof typeof zIndexPartListings;

type ZIndexParts = PartBook<ZIndexPart> & {
  readonly addressOf: (part: ZIndexPart) => string;
  readonly shownAt: (pathname: string) => Maybe<ZIndexPart>;
};

const addressOf = (part: ZIndexPart): string => `${demoTab.address(Tabs.zIndex)}${part}/`;

const isPart = (name: string): name is ZIndexPart => name in zIndexPartListings;

const book = partBook.of<ZIndexPart>({
  tab: Tabs.zIndex,
  parts: {
    'why-third-is-on-top': {name: 'Why Third is on top', group: 'The order HTML gives'},
    'how-position-places-a-box': {name: 'How position places a box', group: 'The order HTML gives'},
    'why-9999-still-loses': {name: 'Why 9999 still loses', group: 'The order HTML gives'},
    'what-else-forms-a-stacking-context': {name: 'What else forms a stacking context', group: 'The order HTML gives'},
    'why-a-fixed-banner-still-loses': {name: 'Why a fixed banner still loses', group: 'How we used to raise things'},
    'why-the-popover-wins': {name: 'Why the popover wins', group: 'What the platform gives now'},
    'a-modal-with-the-dialog-element': {
      name: 'A modal with the dialog element', group: 'What the platform gives now'
    },
    'lets-build-this-feature': {name: 'Let’s build this feature', group: 'Apply it'}
  },
  entryOf: part => ({to: addressOf(part), says: zIndexPartListings[part].description})
});

export const zIndexParts: ZIndexParts = {
  ...book,
  addressOf,
  shownAt: pathname => maybe(Object.keys(zIndexPartListings).filter(isPart).find(part => addressOf(part) === pathname))
};
