import {Maybe, maybe} from '@ryandur/sand';
import {dragSortPartListings} from './drag-sort-part-listings';
import {DemoTopics} from '@pages/Demos/demo-topics';
import {demoTab} from '@pages/Demos/demo-tab';
import {Behind, Beside, Onward} from '@pages/Demos/PartFoot';
import {bookEnds} from '@pages/Demos/book-ends';

export type DragSortPage = keyof typeof dragSortPartListings;

export type DragSortGroup = 'What the browser already does' | 'What we build on it';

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

const all: readonly DragSortPart[] =
  [listItemThatDrags, whereItMayLand, theOrderChanges, makingRoom, theItemLeftBehind];

const pages: Record<DragSortPage, DragSortPart> = {
  'where-it-may-land': whereItMayLand,
  'the-order-changes': theOrderChanges,
  'making-room': makingRoom,
  'the-item-left-behind': theItemLeftBehind
};

const isPage = (name: string): name is DragSortPage => Object.keys(pages).includes(name);

const ordinalOf = (part: DragSortPart): number => all.indexOf(part) + 1;

const besidePart = (part: DragSortPart, step: number): Maybe<Beside> =>
  maybe(all[all.indexOf(part) + step])
    .map((beside): Beside => ({kind: 'part', title: `${ordinalOf(beside)}. ${beside.name}`, address: beside.address}));

const previousOf = (part: DragSortPart): Behind =>
  besidePart(part, -1).map((beside): Behind => beside).orElse(bookEnds.behind(DemoTopics.dragAndDrop));

const nextOf = (part: DragSortPart): Onward =>
  besidePart(part, 1).map((beside): Onward => beside).orElse(bookEnds.onward(DemoTopics.dragAndDrop));

const placeOf = (part: DragSortPart): string =>
  `${demoTab.names[DemoTopics.dragAndDrop]} · part ${ordinalOf(part)} of ${all.length}`;

const shownAt = (pathname: string): Maybe<DragSortPage> =>
  maybe(Object.keys(pages).filter(isPage).find(page => pages[page].address === pathname));

export const dragSortBook = {
  listItemThatDrags, whereItMayLand, theOrderChanges, makingRoom, theItemLeftBehind,
  all, pages, ordinalOf, previousOf, nextOf, placeOf, shownAt
};
