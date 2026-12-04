import {Maybe, maybe, nothing} from '@ryandur/sand';
import names from '@navigation/names.json';
import {DemoTopics} from '@pages/Demos/demo-topics';
import {demoTab} from '@pages/Demos/demo-tab';
import {PartPlace, TablePart, tableParts} from './part-pages';

export type Tutorial = keyof typeof names.tables;

type ToldInAStory = Exclude<Tutorial, 'column'>;

type TableTutorials = {
  all: () => readonly Tutorial[];
  nameOf: (tutorial: Tutorial) => string;
  minutesOf: (tutorial: Tutorial) => number;
  saysOf: (tutorial: Tutorial) => string;
  addressOf: (tutorial: Tutorial) => string;
  ordinalOf: (tutorial: Tutorial) => number;
  placeOf: (tutorial: Tutorial) => PartPlace;
  storyIdOf: (tutorial: ToldInAStory) => string;
  fragmentOn: (tutorial: Tutorial, hash: string) => string;
  at: (pathname: string) => Maybe<Tutorial>;
  movedTo: (pathname: string, hash: string) => Maybe<Tutorial>;
  called: (name: string, hash: string, opened: readonly string[]) => Maybe<Tutorial>;
  retired: ReadonlyMap<string, readonly Tutorial[]>;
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

const minutes: Record<Tutorial, number> = {column: 6, row: 3, menu: 7, resize: 7};

const stories: Record<ToldInAStory, string> = {
  row: 'sort-row-story',
  menu: 'menu-rank-story',
  resize: 'resize-widen-story'
};

const retired = new Map<string, readonly Tutorial[]>([['sort', ['column', 'row']]]);

const storiesTold: Partial<Record<Tutorial, string>> = stories;

const fragmentOf = (tutorial: Tutorial): Maybe<string> => maybe(storiesTold[tutorial]).map(id => `#${id}`);

const retiredStories = new Map<string, Tutorial>([['#sort-column-story', 'column']]);

const tells = (heir: Tutorial, hash: string): boolean =>
  fragmentOf(heir).map(fragment => fragment === hash).orElse(false) || retiredStories.get(hash) === heir;

const telling = (heirs: readonly Tutorial[], hash: string): Maybe<Tutorial> =>
  maybe(heirs.find(heir => tells(heir, hash)));

const fragmentOn = (tutorial: Tutorial, hash: string): string =>
  fragmentOf(tutorial).mBind(fragment => fragment === hash ? maybe(fragment) : nothing()).orElse('');

const firstOpened = (heirs: readonly Tutorial[], opened: readonly string[]): Maybe<Tutorial> =>
  maybe(opened.flatMap(name => heirs.filter(heir => heir === name))[0]);

const heirOf = (slug: string, hash: string, opened: readonly string[]): Maybe<Tutorial> =>
  maybe(retired.get(slug)).mBind(heirs =>
    telling(heirs, hash).or(() => firstOpened(heirs, opened)).or(() => maybe(heirs[0])));

const addressOf = (slug: string): string => `${demoTab.address(DemoTopics.tables)}${slug}/`;

const slugAt = (pathname: string): Maybe<string> =>
  maybe([...inOrder, ...retired.keys()].find(slug => pathname === addressOf(slug)));

const called = (name: string, hash: string, opened: readonly string[]): Maybe<Tutorial> =>
  maybe(inOrder.find(tutorial => tutorial === name)).or(() => heirOf(name, hash, opened));

const movedTo = (pathname: string, hash: string): Maybe<Tutorial> =>
  slugAt(pathname).mBind(slug => called(slug, hash, []));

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
  storyIdOf: tutorial => stories[tutorial],
  fragmentOn,
  // the server never sees a fragment, so the page a path shows is chosen without one,
  // and only the move after hydration reads it
  at: pathname => movedTo(pathname, ''),
  movedTo,
  called,
  retired,
  startingPart: 'the-live-table-and-the-store'
};
