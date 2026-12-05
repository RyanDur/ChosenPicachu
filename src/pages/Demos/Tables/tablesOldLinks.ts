import {Path} from 'react-router';
import {empty, Maybe, maybe, nothing, some} from '@ryandur/sand';
import {addressQuery} from '@navigation/search-params';
import type {Mover} from '../movers';
import {stations} from '../headings';
import {Asked, retiredChoices} from './retired-choices';
import {tableTutorials, Tutorial} from './tutorial-pages';
import {TablePart, tableParts} from './part-pages';
import {livingStories} from './living-stories';
import {featuresPlace} from './features-place';

const tellers = new Map<string, TablePart>([
  [livingStories.ids.still, 'the-still-table'],
  [livingStories.ids.flow, 'the-live-table-and-the-store'],
  [livingStories.ids.store, 'the-live-table-and-the-store']
]);

const storiesNotOnTheirPage = new Set([livingStories.ids.still, livingStories.ids.flow]);

const carrying = (params: URLSearchParams, hash: string) => (pathname: string): Path => ({
  pathname,
  search: retiredChoices.searchWithout(params),
  hash
});

type StationPlace = Omit<Path, 'search'>;

const stationed = new Map<string, StationPlace>([
  ...tableParts.inOrder.map((part, index): [string, StationPlace] =>
    [`#${stations.idOf(index + 1)}`, {pathname: tableParts.addressOf(part), hash: ''}]),
  [`#${stations.idOf(tableParts.count + 1)}`, {pathname: tableParts.tabAddress, hash: `#${featuresPlace.id}`}]
]);

const pageForNamedTutorial = (asked: Asked, params: URLSearchParams, hash: string): Maybe<Path> => {
  const kept = stationed.has(hash) ? '' : tableTutorials.fragmentKept(hash);
  return asked.tutorial
    .mBind(name => tableTutorials.called(name, hash, asked.openedStories))
    .map(tutorial => carrying(params, kept)(tableTutorials.addressOf(tutorial)));
};

const pageTelling = (story: string): Maybe<string> => maybe(tellers.get(story)).map(tableParts.addressOf);

const fragmentOf = (story: string): string => `#${livingStories.titleIdOf(story)}`;

const pageForFragment = (hash: string): Maybe<string> =>
  maybe([...tellers.keys()].find(story => fragmentOf(story) === hash)).mBind(pageTelling);

const fragmentOnItsPage = (hash: string): string =>
  [...storiesNotOnTheirPage].some(story => fragmentOf(story) === hash) ? '' : hash;

const placeForStation = (params: URLSearchParams, hash: string): Maybe<Path> =>
  maybe(stationed.get(hash)).map(({pathname, hash: place}) => carrying(params, place)(pathname));

const pageForNamedStory = (asked: Asked, pathname: string, hash: string): Maybe<string> =>
  maybe(asked.namedStories.find(story => tellers.has(story)))
    .mBind(first => empty(hash) ? pageTelling(first) : maybe(pathname));

const fromTheTab = (pathname: string, params: URLSearchParams, hash: string): Maybe<Path> => {
  if (pathname !== tableParts.tabAddress) return nothing();
  const asked = retiredChoices.askedIn(params);
  const keepingTheFragment = carrying(params, fragmentOnItsPage(hash));
  return pageForFragment(hash).map(keepingTheFragment)
    .or(() => pageForNamedTutorial(asked, params, hash))
    .or(() => placeForStation(params, hash))
    .or(() => pageForNamedStory(asked, pathname, hash).map(keepingTheFragment));
};

const toItsOwnAddress = (pathname: string, params: URLSearchParams, hash: string): Maybe<Path> => {
  const kept = tableTutorials.fragmentKept(hash);
  const arrived = (tutorial: Tutorial): boolean => pathname === tableTutorials.addressOf(tutorial) && kept === hash;
  return tableTutorials.movedTo(pathname, hash)
    .mBind(tutorial => arrived(tutorial) ? nothing() : some(tutorial))
    .map(tutorial =>
      ({pathname: tableTutorials.addressOf(tutorial), search: addressQuery.fromParams(params), hash: kept}));
};

export const tablesOldLinks: Mover = {
  movedFrom: (pathname, params, hash) =>
    fromTheTab(pathname, params, hash).or(() => toItsOwnAddress(pathname, params, hash)),
  retired: retiredChoices
};
