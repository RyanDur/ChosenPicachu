import {Path} from 'react-router';
import {empty, Maybe, maybe, nothing, some} from '@ryandur/sand';
import type {OldLinks} from '../../oldLinks';
import type {DecodedChoices} from '@navigation/searchParams';
import {demoTab, Tabs} from '../../tab';
import {RetiredTableChoices, retiredTableChoices} from './retiredTableChoices';
import {TablePart, Tutorial, tableTutorials, tablesBook} from '../partPages';
import {retiredStories} from './retiredStories';

const tellers = new Map<string, TablePart>([
  [retiredStories.ids.still, 'the-still-table'],
  [retiredStories.ids.flow, 'the-live-table-and-the-store'],
  [retiredStories.ids.store, 'the-live-table-and-the-store']
]);

const arrivingAt = (hash: string) => (pathname: string): Path => ({pathname, search: '', hash});

type StationPlace = Omit<Path, 'search'>;

const slicesHeading: StationPlace =
  {pathname: tablesBook.addressOf('the-slices'), hash: `#${tablesBook.headingIdOf('the-slices')}`};

const topOf = (part: TablePart): StationPlace => ({pathname: tablesBook.addressOf(part), hash: ''});

const stationed = new Map<string, StationPlace>([
  ['#station-1', topOf('the-need-and-its-clues')],
  ['#station-2', topOf('the-sketch')],
  ['#station-3', topOf('the-slices')],
  ['#station-4', topOf('the-still-table')],
  ['#station-5', topOf('the-live-table-and-the-store')],
  ['#station-6', slicesHeading],
  ['#features-asked-for', slicesHeading]
]);

const pageForNamedTutorial = (asked: RetiredTableChoices, hash: string): Maybe<Path> => {
  const kept = stationed.has(hash) ? '' : tableTutorials.fragmentKept(hash);
  return asked.tutorial
    .mBind(name => tableTutorials.called(name, hash, asked.openedStories))
    .map(tutorial => arrivingAt(kept)(tablesBook.addressOf(tutorial)));
};

const pageTelling = (story: string): Maybe<string> => maybe(tellers.get(story)).map(tablesBook.addressOf);

const fragmentOf = (story: string): string => `#${retiredStories.titleIdOf(story)}`;

const pageForFragment = (hash: string): Maybe<string> =>
  maybe([...tellers.keys()].find(story => fragmentOf(story) === hash)).mBind(pageTelling);

const placeForStation = (hash: string): Maybe<Path> =>
  maybe(stationed.get(hash)).map(({pathname, hash: place}) => arrivingAt(place)(pathname));

const pageForNamedStory = (asked: RetiredTableChoices, pathname: string, hash: string): Maybe<string> =>
  maybe(asked.namedStories.find(story => tellers.has(story)))
    .mBind(first => empty(hash) ? pageTelling(first) : maybe(pathname));

const pathFromTab = (pathname: string, decoded: DecodedChoices, hash: string): Maybe<Path> => {
  if (pathname !== demoTab.address(Tabs.tables)) return nothing();
  const asked = retiredTableChoices.askedIn(decoded);
  return pageForFragment(hash).map(arrivingAt(''))
    .or(() => pageForNamedTutorial(asked, hash))
    .or(() => placeForStation(hash))
    .or(() => pageForNamedStory(asked, pathname, hash).map(arrivingAt(hash)));
};

const toItsOwnAddress = (pathname: string, hash: string): Maybe<Path> => {
  const kept = tableTutorials.fragmentKept(hash);
  const arrived = (tutorial: Tutorial): boolean => pathname === tablesBook.addressOf(tutorial) && kept === hash;
  return tableTutorials.movedTo(pathname, hash)
    .mBind(tutorial => arrived(tutorial) ? nothing() : some(tutorial))
    .map(tutorial => arrivingAt(kept)(tablesBook.addressOf(tutorial)));
};

const partTopFor = (pathname: string, hash: string): Maybe<Path> =>
  pageForFragment(hash).mBind(page => page === pathname ? some(arrivingAt('')(page)) : nothing());

export const tablesOldLinks: OldLinks = {
  movedFrom: (pathname, decoded, hash) =>
    pathFromTab(pathname, decoded, hash)
      .or(() => partTopFor(pathname, hash))
      .or(() => toItsOwnAddress(pathname, hash)),
  retired: retiredTableChoices
};
