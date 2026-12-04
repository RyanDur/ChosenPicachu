import {Maybe, maybe} from '@ryandur/sand';
import {tablePartListings} from './table-part-listings';
import {DemoTopics} from '@pages/Demos/demo-topics';
import {demoTab} from '@pages/Demos/demo-tab';
import {designHeading, needHeading, storiesHeading} from '@pages/Demos/headings';
import type {Place} from '@navigation/search-params';

export type TablePart = keyof typeof tablePartListings;

type Told = {
  name: string;
  says: string;
  minutes: number;
  ordinal: number;
};

const askedFor = ['the-need-and-its-clues', 'the-sketch', 'the-slices'] as const satisfies readonly TablePart[];

const stories = ['the-still-table', 'the-live-table-and-the-store'] as const satisfies readonly TablePart[];

const inOrder: readonly TablePart[] = [...askedFor, ...stories];

const titles: Record<TablePart, string> = {
  'the-need-and-its-clues': needHeading.title,
  'the-sketch': designHeading.title,
  'the-slices': storiesHeading.title,
  'the-still-table': 'Read the market in a table',
  'the-live-table-and-the-store': 'Watch the market live'
};

const minutes: Record<TablePart, number> = {
  'the-need-and-its-clues': 2,
  'the-sketch': 3,
  'the-slices': 2,
  'the-still-table': 5,
  'the-live-table-and-the-store': 8
};

export type PartPlace = Place & {
  title: string;
};

const tabAddress = demoTab.address(DemoTopics.tables);

const addressOf = (part: TablePart): string => `${tabAddress}${part}/`;

const ordinalOf = (part: TablePart): number => inOrder.indexOf(part) + 1;

const numbered = (ordinal: number, title: string): string => `${ordinal}. ${title}`;

const placeOf = (part: TablePart): PartPlace =>
  ({title: numbered(ordinalOf(part), titles[part]), to: addressOf(part)});

export const tableParts = {
  told: (part: TablePart): Told => ({
    name: titles[part],
    minutes: minutes[part],
    ordinal: ordinalOf(part),
    says: tablePartListings[part].description
  }),
  tabAddress,
  addressOf,
  placeOf,
  numbered,
  shownAt: (pathname: string): Maybe<TablePart> => maybe(inOrder.find(part => pathname === addressOf(part))),
  inOrder,
  askedFor,
  stories,
  count: inOrder.length
};
