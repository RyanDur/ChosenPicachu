import {Maybe, maybe} from '@ryandur/sand';
import names from '@navigation/names.json';
import {DemoTopics, demoTab} from '@pages/Demos';
import {PartPlace, TablePart, tableParts} from './part-pages';

export type Tutorial = keyof typeof names.tables;

type TableTutorials = {
  all: () => readonly Tutorial[];
  nameOf: (tutorial: Tutorial) => string;
  minutesOf: (tutorial: Tutorial) => number;
  saysOf: (tutorial: Tutorial) => string;
  addressOf: (tutorial: Tutorial) => string;
  ordinalOf: (tutorial: Tutorial) => number;
  placeOf: (tutorial: Tutorial) => PartPlace;
  at: (pathname: string) => Maybe<Tutorial>;
  called: (name: string) => Maybe<Tutorial>;
  retired: Readonly<Record<string, Tutorial>>;
  startingPart: TablePart;
};

const places: Record<Tutorial, number> = {column: 1, row: 2, menu: 3, resize: 4};

const inOrder: readonly Tutorial[] = Object.keys(places)
  .filter((key): key is Tutorial => key in places)
  .sort((one, other) => places[one] - places[other]);

const named: Record<Tutorial, string> = {
  column: 'Move a column',
  row: 'Move a row',
  menu: 'Order the rows by a measure',
  resize: 'Widen a column'
};

const minutes: Record<Tutorial, number> = {column: 9, row: 9, menu: 7, resize: 7};

const retired: Record<string, Tutorial> = {sort: 'column'};

const addressOf = (slug: string): string => `${demoTab.address(DemoTopics.tables)}${slug}/`;

const called = (name: string): Maybe<Tutorial> =>
  maybe(inOrder.find(tutorial => tutorial === name) ?? retired[name]);

const ordinalOf = (tutorial: Tutorial): number => tableParts.count + inOrder.indexOf(tutorial) + 1;

export const tableTutorials: TableTutorials = {
  all: () => inOrder,
  nameOf: tutorial => named[tutorial],
  minutesOf: tutorial => minutes[tutorial],
  saysOf: tutorial => names.tables[tutorial].description,
  addressOf,
  ordinalOf,
  placeOf: tutorial => ({
    title: tableParts.numbered(ordinalOf(tutorial), named[tutorial]),
    to: addressOf(tutorial)
  }),
  at: pathname => maybe([...inOrder, ...Object.keys(retired)].find(slug => pathname === addressOf(slug))).mBind(called),
  called,
  retired,
  startingPart: 'the-live-table-and-the-store'
};
