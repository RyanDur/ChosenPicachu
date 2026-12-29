import {Path} from 'react-router';
import {empty, Maybe, maybe, nothing, some} from '@ryandur/sand';
import type {OldLinks} from '../oldLinks';
import type {DecodedChoices} from '@navigation/searchParams';
import {stations} from '../headings';
import {Asked, retiredTableChoices} from './retiredTableChoices';
import {tableTutorials, Tutorial} from './tutorialPages';
import {TablePart, tableParts} from './partPages';
import {livingStories} from './livingStories';

const tellers = new Map<string, TablePart>([
  [livingStories.ids.still, 'the-still-table'],
  [livingStories.ids.flow, 'the-live-table-and-the-store'],
  [livingStories.ids.store, 'the-live-table-and-the-store']
]);

const arrivingAt = (hash: string) => (pathname: string): Path => ({pathname, search: '', hash});

type StationPlace = Omit<Path, 'search'>;

const theSlicesHeading: StationPlace =
  {pathname: tableParts.addressOf('the-slices'), hash: `#${tableParts.headingIdOf('the-slices')}`};

const stationed = new Map<string, StationPlace>([
  ...tableParts.inOrder.map((part, index): [string, StationPlace] =>
    [`#${stations.idOf(index + 1)}`, {pathname: tableParts.addressOf(part), hash: ''}]),
  [`#${stations.idOf(tableParts.count + 1)}`, theSlicesHeading],
  ['#features-asked-for', theSlicesHeading]
]);

const pageForNamedTutorial = (asked: Asked, hash: string): Maybe<Path> => {
  const kept = stationed.has(hash) ? '' : tableTutorials.fragmentKept(hash);
  return asked.tutorial
    .mBind(name => tableTutorials.called(name, hash, asked.openedStories))
    .map(tutorial => arrivingAt(kept)(tableTutorials.addressOf(tutorial)));
};

const pageTelling = (story: string): Maybe<string> => maybe(tellers.get(story)).map(tableParts.addressOf);

const fragmentOf = (story: string): string => `#${livingStories.titleIdOf(story)}`;

const pageForFragment = (hash: string): Maybe<string> =>
  maybe([...tellers.keys()].find(story => fragmentOf(story) === hash)).mBind(pageTelling);

const placeForStation = (hash: string): Maybe<Path> =>
  maybe(stationed.get(hash)).map(({pathname, hash: place}) => arrivingAt(place)(pathname));

const pageForNamedStory = (asked: Asked, pathname: string, hash: string): Maybe<string> =>
  maybe(asked.namedStories.find(story => tellers.has(story)))
    .mBind(first => empty(hash) ? pageTelling(first) : maybe(pathname));

const fromTheTab = (pathname: string, decoded: DecodedChoices, hash: string): Maybe<Path> => {
  if (pathname !== tableParts.tabAddress) return nothing();
  const asked = retiredTableChoices.askedIn(decoded);
  return pageForFragment(hash).map(arrivingAt(''))
    .or(() => pageForNamedTutorial(asked, hash))
    .or(() => placeForStation(hash))
    .or(() => pageForNamedStory(asked, pathname, hash).map(arrivingAt(hash)));
};

const toItsOwnAddress = (pathname: string, hash: string): Maybe<Path> => {
  const kept = tableTutorials.fragmentKept(hash);
  const arrived = (tutorial: Tutorial): boolean => pathname === tableTutorials.addressOf(tutorial) && kept === hash;
  return tableTutorials.movedTo(pathname, hash)
    .mBind(tutorial => arrived(tutorial) ? nothing() : some(tutorial))
    .map(tutorial => arrivingAt(kept)(tableTutorials.addressOf(tutorial)));
};

const toTheTopOfItsPart = (pathname: string, hash: string): Maybe<Path> =>
  pageForFragment(hash).mBind(page => page === pathname ? some(arrivingAt('')(page)) : nothing());

export const tablesOldLinks: OldLinks = {
  movedFrom: (pathname, decoded, hash) =>
    fromTheTab(pathname, decoded, hash)
      .or(() => toTheTopOfItsPart(pathname, hash))
      .or(() => toItsOwnAddress(pathname, hash)),
  choicesImpliedAt: () => ({}),
  retired: retiredTableChoices
};
