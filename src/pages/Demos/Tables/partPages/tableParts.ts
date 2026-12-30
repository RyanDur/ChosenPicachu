import {Maybe, maybe} from '@ryandur/sand';
import {tablePartListings} from './tablePartListings';
import {Tabs, demoTab} from '@pages/Demos/tab';
import {designHeading, storiesHeading} from '@pages/Demos/headings';
import type {Place} from '@navigation/searchParams';
import {needHeading} from './needHeading';

export type TablePart = keyof typeof tablePartListings;

type PartOverview = {
  name: string;
  says: string;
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

export type PartPlace = Place & {
  title: string;
};

const tabAddress = demoTab.address(Tabs.tables);

const addressOf = (part: TablePart): string => `${tabAddress}${part}/`;

const ordinalOf = (part: TablePart): number => inOrder.indexOf(part) + 1;

const numbered = (ordinal: number, title: string): string => `${ordinal}. ${title}`;

const placeOf = (part: TablePart): PartPlace =>
  ({title: numbered(ordinalOf(part), titles[part]), to: addressOf(part)});

export const tableParts = {
  overviewOf: (part: TablePart): PartOverview => ({
    name: titles[part],
    ordinal: ordinalOf(part),
    says: tablePartListings[part].description
  }),
  tabAddress,
  addressOf,
  headingIdOf: (part: TablePart): string => `${part}-heading`,
  placeOf,
  numbered,
  shownAt: (pathname: string): Maybe<TablePart> => maybe(inOrder.find(part => pathname === addressOf(part))),
  inOrder,
  askedFor,
  stories,
  count: inOrder.length
};
