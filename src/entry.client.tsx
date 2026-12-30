import {createBrowserRouter, matchRoutes, RouteMatch} from 'react-router';
import {asyncSuccess, asyncTryCatch, foldAll, maybe, Result} from '@ryandur/sand';
import {lazily, siteOpenedBy} from './routes';
import {hydrateTheSite} from './hydrateTheSite';

const basename = import.meta.env.BASE_URL;
const site = siteOpenedBy(lazily());

type RoomLoadFailure = {readonly address: string; readonly thrown: unknown};

const loaded = (): Result.Async<void, RoomLoadFailure> => asyncSuccess(undefined);

const opened = ({route}: RouteMatch): Result.Async<void, RoomLoadFailure> => {
  const {lazy} = route;
  return typeof lazy === 'function'
    ? asyncTryCatch(lazy, (thrown): RoomLoadFailure => ({address: window.location.pathname, thrown})).map(room => {
      // eslint-disable-next-line no-restricted-syntax -- React Router hands over the route module to finish in place
      Object.assign(route, {...room, lazy: undefined});
    })
    : loaded();
};

// the page was drawn with its rooms in place, and a room still loading would hydrate as the fallback instead
foldAll<void, void, Result.Async<void, RoomLoadFailure>>(
  maybe(matchRoutes([site], window.location, basename)).orElse([]).map(opened),
  loaded,
  loaded()
).onSuccess(() => {
  const router = createBrowserRouter([site], {basename, hydrationData: {}});
  hydrateTheSite.overTheBuiltPage(router);
})
  .onFailure(({address, thrown}) => console.error(`the room at ${address} did not load`, thrown));
