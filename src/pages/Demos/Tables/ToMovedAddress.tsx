import {FC} from 'react';
import {Location, Navigate, Path, useLocation} from 'react-router';
import {empty, Maybe, maybe} from '@ryandur/sand';
import {useHydrated} from '@components';
import {useSearchParamsOnceHydrated} from '@navigation/search-params';
import {retiredChoices} from './retired-choices';
import {useLiveChoices} from '../useLiveChoices';
import {tableTutorials} from './tutorial-pages';
import {TablePart, tableParts} from './part-pages';
import {livingStories} from './living-stories';
import {stations} from '../headings';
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

const openedStories = (params: URLSearchParams): string[] =>
  maybe(params.get(retiredChoices.openedStories)).orElse('').split(',');

const pageForNamedTutorial = (params: URLSearchParams, hash: string): Maybe<Path> => {
  const kept = stationed.has(hash) ? '' : tableTutorials.fragmentKept(hash);
  return maybe(params.get(retiredChoices.tutorial))
    .mBind(name => tableTutorials.called(name, hash, openedStories(params)))
    .map(tutorial => carrying(params, kept)(tableTutorials.addressOf(tutorial)));
};

const pageTelling = (story: string): Maybe<string> => maybe(tellers.get(story)).map(tableParts.addressOf);

const fragmentOf = (story: string): string => `#${livingStories.titleIdOf(story)}`;

const pageForFragment = (hash: string): Maybe<string> =>
  maybe([...tellers.keys()].find(story => fragmentOf(story) === hash)).mBind(pageTelling);

const fragmentOnItsPage = (hash: string): string =>
  [...storiesNotOnTheirPage].some(story => fragmentOf(story) === hash) ? '' : hash;

type StationPlace = Omit<Path, 'search'>;

const stationed = new Map<string, StationPlace>([
  ...tableParts.inOrder.map((part, index): [string, StationPlace] =>
    [`#${stations.idOf(index + 1)}`, {pathname: tableParts.addressOf(part), hash: ''}]),
  [`#${stations.idOf(tableParts.count + 1)}`, {pathname: tableParts.tabAddress, hash: `#${featuresPlace.id}`}]
]);

const placeForStation = (params: URLSearchParams, hash: string): Maybe<Path> =>
  maybe(stationed.get(hash)).map(({pathname, hash: place}) => carrying(params, place)(pathname));

const storiesNamed = (params: URLSearchParams): string[] =>
  maybe(params.get(livingStories.param)).orElse('').split(',').filter(story => tellers.has(story));

const pageForNamedStory = (params: URLSearchParams, {pathname, hash}: Location): Maybe<string> =>
  maybe(storiesNamed(params)[0]).mBind(first => empty(hash) ? pageTelling(first) : maybe(pathname));

export const ToMovedAddress: FC = () => {
  const params = useSearchParamsOnceHydrated();
  const location = useLocation();
  const hydrated = useHydrated();
  const keepingTheFragment = carrying(params, fragmentOnItsPage(location.hash));
  const moved = pageForFragment(location.hash).map(keepingTheFragment)
    .or(() => pageForNamedTutorial(params, location.hash))
    .or(() => placeForStation(params, location.hash))
    .or(() => pageForNamedStory(params, location).map(keepingTheFragment));
  useLiveChoices(retiredChoices, moved.isNothing);
  return moved.either(to => hydrated && <Navigate replace to={to}/>, () => null);
};
