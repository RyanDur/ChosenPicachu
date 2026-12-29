import {Maybe, maybe} from '@ryandur/sand';
import {dragSortPartListings} from './dragSortPartListings';
import {DemoTopics} from '@pages/Demos/demoTopics';
import {demoTab} from '@pages/Demos/demoTab';
import {Neighbor, NeighborOrEnd, PossibleNeighbor} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/bookEnds';

export type DragSortPage = keyof typeof dragSortPartListings;

export type DragSortGroup = 'What the browser already does' | 'What we build on it' | 'The keyboard';

export type DragSortPart = {
  readonly group: DragSortGroup;
  readonly name: string;
  readonly says: string;
  readonly address: string;
};

const tabAddress = demoTab.address(DemoTopics.dragAndDrop);

const draggableItemPart: DragSortPart = {
  group: 'What the browser already does',
  name: 'A list item that drags',
  says: 'One attribute lets the browser lift an item. This part shows what the browser does with it before we write ' +
    'any script.',
  address: tabAddress
};

const dropAcceptancePart: DragSortPart = {
  group: 'What the browser already does',
  name: 'Where it may land',
  says: dragSortPartListings['where-it-may-land'].description,
  address: `${tabAddress}where-it-may-land/`
};

const dropReorderPart: DragSortPart = {
  group: 'What the browser already does',
  name: 'The order changes',
  says: dragSortPartListings['the-order-changes'].description,
  address: `${tabAddress}the-order-changes/`
};

const reorderTimingPart: DragSortPart = {
  group: 'What we build on it',
  name: 'Making room: as we hover, or on the drop',
  says: dragSortPartListings['making-room'].description,
  address: `${tabAddress}making-room/`
};

const dragSourcePart: DragSortPart = {
  group: 'What we build on it',
  name: 'The item left behind: keep it or hide it',
  says: dragSortPartListings['the-item-left-behind'].description,
  address: `${tabAddress}the-item-left-behind/`
};

const reorderAnimationPart: DragSortPart = {
  group: 'What we build on it',
  name: 'Sliding the neighbors',
  says: dragSortPartListings['sliding-the-neighbors'].description,
  address: `${tabAddress}sliding-the-neighbors/`
};

const keyboardReorderPart: DragSortPart = {
  group: 'The keyboard',
  name: 'The same moves from the keyboard',
  says: dragSortPartListings['the-same-moves-from-the-keyboard'].description,
  address: `${tabAddress}the-same-moves-from-the-keyboard/`
};

const all: readonly DragSortPart[] = [
  draggableItemPart, dropAcceptancePart, dropReorderPart, reorderTimingPart, dragSourcePart, reorderAnimationPart,
  keyboardReorderPart
];

const pages: Record<DragSortPage, DragSortPart> = {
  'where-it-may-land': dropAcceptancePart,
  'the-order-changes': dropReorderPart,
  'making-room': reorderTimingPart,
  'the-item-left-behind': dragSourcePart,
  'sliding-the-neighbors': reorderAnimationPart,
  'the-same-moves-from-the-keyboard': keyboardReorderPart
};

const isPage = (name: string): name is DragSortPage => Object.keys(pages).includes(name);

const ordinalOf = (part: DragSortPart): number => all.indexOf(part) + 1;

const neighborOf = (part: DragSortPart, step: number): Maybe<Neighbor> =>
  maybe(all[all.indexOf(part) + step])
    .map((neighbor): Neighbor =>
      ({type: 'part', title: `${ordinalOf(neighbor)}. ${neighbor.name}`, address: neighbor.address}));

const previousOf = (part: DragSortPart): PossibleNeighbor =>
  bookEnds.behind(DemoTopics.dragAndDrop, neighborOf(part, -1));

const nextOf = (part: DragSortPart): NeighborOrEnd => bookEnds.onward(DemoTopics.dragAndDrop, neighborOf(part, 1));

const placeOf = (part: DragSortPart): string =>
  `${demoTab.names[DemoTopics.dragAndDrop]} · part ${ordinalOf(part)} of ${all.length}`;

const shownAt = (pathname: string): Maybe<DragSortPage> =>
  maybe(Object.keys(pages).filter(isPage).find(page => pages[page].address === pathname));

export const dragSortBook = {
  draggableItemPart, dropAcceptancePart, dropReorderPart, reorderTimingPart, dragSourcePart, reorderAnimationPart,
  keyboardReorderPart, all, pages, ordinalOf, previousOf, nextOf, placeOf, shownAt
};
