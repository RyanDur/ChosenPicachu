import {Maybe} from '@ryandur/sand';
import {PartBook, partBook} from '@pages/Demos/part/partBook';
import {partPages} from '@pages/Demos/part/partPages';
import {Tabs, demoTab} from '@pages/Demos/tab';
import {dragSortPartListings} from './dragSortPartListings';

export type DragSortPage = keyof typeof dragSortPartListings;

type DragSortPart = 'a-list-item-that-drags' | DragSortPage;

type DragSortBook = PartBook<DragSortPart> & {readonly shownAt: (pathname: string) => Maybe<DragSortPage>};

const groups = {
  browser: 'What the browser already does',
  built: 'What we build on it',
  keyboard: 'The keyboard'
} as const;

const pages = partPages.of(Tabs.dragAndDrop, dragSortPartListings);

const draggableItem = {
  to: demoTab.address(Tabs.dragAndDrop),
  says: 'One attribute lets the browser lift an item. This part shows what the browser does with it before we write ' +
    'any script.'
};

const book = partBook.of<DragSortPart>({
  tab: Tabs.dragAndDrop,
  parts: {
    'a-list-item-that-drags': {name: 'A list item that drags', group: groups.browser},
    'where-it-may-land': {name: 'Where it may land', group: groups.browser},
    'the-order-changes': {name: 'The order changes', group: groups.browser},
    'making-room': {name: 'Making room: as we hover, or on the drop', group: groups.built},
    'the-item-left-behind': {name: 'The item left behind: keep it or hide it', group: groups.built},
    'sliding-the-neighbors': {name: 'Sliding the neighbors', group: groups.built},
    'the-same-moves-from-the-keyboard': {name: 'The same moves from the keyboard', group: groups.keyboard}
  },
  entryOf: part => pages.has(part) ? pages.entryOf(part) : draggableItem
});

export const dragSortBook: DragSortBook = {...book, shownAt: pages.shownAt};
