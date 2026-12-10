import {Maybe, maybe} from '@ryandur/sand';
import {dragSortPartListings} from './drag-sort-part-listings';
import {DemoTopics} from '@pages/Demos/demo-topics';
import {demoTab} from '@pages/Demos/demo-tab';
import {Beside, Onward, WayBack} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/book-ends';

export type DragSortPage = keyof typeof dragSortPartListings;

export type DragSortGroup = 'What the browser already does' | 'What we build on it' | 'The keyboard';

export type DragSortPart = {
  readonly group: DragSortGroup;
  readonly name: string;
  readonly says: string;
  readonly minutes: number;
  readonly address: string;
};

const tabAddress = demoTab.address(DemoTopics.dragAndDrop);

const listItemThatDrags: DragSortPart = {
  group: 'What the browser already does',
  name: 'A list item that drags',
  says: 'One attribute lets the browser lift an item. This part shows what the browser does with it before we write ' +
    'any script.',
  minutes: 6,
  address: tabAddress
};

const whereItMayLand: DragSortPart = {
  group: 'What the browser already does',
  name: 'Where it may land',
  says: dragSortPartListings['where-it-may-land'].description,
  minutes: 2,
  address: `${tabAddress}where-it-may-land/`
};

const theOrderChanges: DragSortPart = {
  group: 'What the browser already does',
  name: 'The order changes',
  says: dragSortPartListings['the-order-changes'].description,
  minutes: 2,
  address: `${tabAddress}the-order-changes/`
};

const makingRoom: DragSortPart = {
  group: 'What we build on it',
  name: 'Making room: as we hover, or on the drop',
  says: dragSortPartListings['making-room'].description,
  minutes: 3,
  address: `${tabAddress}making-room/`
};

const theItemLeftBehind: DragSortPart = {
  group: 'What we build on it',
  name: 'The item left behind: keep it or hide it',
  says: dragSortPartListings['the-item-left-behind'].description,
  minutes: 2,
  address: `${tabAddress}the-item-left-behind/`
};

const slidingTheNeighbors: DragSortPart = {
  group: 'What we build on it',
  name: 'Sliding the neighbors',
  says: dragSortPartListings['sliding-the-neighbors'].description,
  minutes: 2,
  address: `${tabAddress}sliding-the-neighbors/`
};

const theSameMovesFromTheKeyboard: DragSortPart = {
  group: 'The keyboard',
  name: 'The same moves from the keyboard',
  says: dragSortPartListings['the-same-moves-from-the-keyboard'].description,
  minutes: 2,
  address: `${tabAddress}the-same-moves-from-the-keyboard/`
};

const all: readonly DragSortPart[] = [
  listItemThatDrags, whereItMayLand, theOrderChanges, makingRoom, theItemLeftBehind, slidingTheNeighbors,
  theSameMovesFromTheKeyboard
];

const pages: Record<DragSortPage, DragSortPart> = {
  'where-it-may-land': whereItMayLand,
  'the-order-changes': theOrderChanges,
  'making-room': makingRoom,
  'the-item-left-behind': theItemLeftBehind,
  'sliding-the-neighbors': slidingTheNeighbors,
  'the-same-moves-from-the-keyboard': theSameMovesFromTheKeyboard
};

const isPage = (name: string): name is DragSortPage => Object.keys(pages).includes(name);

const ordinalOf = (part: DragSortPart): number => all.indexOf(part) + 1;

const besidePart = (part: DragSortPart, step: number): Maybe<Beside> =>
  maybe(all[all.indexOf(part) + step])
    .map((beside): Beside => ({kind: 'part', title: `${ordinalOf(beside)}. ${beside.name}`, address: beside.address}));

const previousOf = (part: DragSortPart): WayBack => bookEnds.behind(DemoTopics.dragAndDrop, besidePart(part, -1));

const nextOf = (part: DragSortPart): Onward => bookEnds.onward(DemoTopics.dragAndDrop, besidePart(part, 1));

const placeOf = (part: DragSortPart): string =>
  `${demoTab.names[DemoTopics.dragAndDrop]} · part ${ordinalOf(part)} of ${all.length}`;

const shownAt = (pathname: string): Maybe<DragSortPage> =>
  maybe(Object.keys(pages).filter(isPage).find(page => pages[page].address === pathname));

export const dragSortBook = {
  listItemThatDrags, whereItMayLand, theOrderChanges, makingRoom, theItemLeftBehind, slidingTheNeighbors,
  theSameMovesFromTheKeyboard, all, pages, ordinalOf, previousOf, nextOf, placeOf, shownAt
};
