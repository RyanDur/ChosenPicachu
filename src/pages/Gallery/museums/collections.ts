import {Result} from '@ryandur/sand';
import {Museum} from '@pages/Gallery/museum';
import {GetAllArt, GetArt, SearchArt} from '@pages/Gallery/museums/requests';
import {AllArt, Art, Availability, SearchOptions} from '@pages/Gallery/museums/answers';
import {HTTPError} from '@transport';
import {aic} from '@pages/Gallery/museums/aic';
import {harvard} from '@pages/Gallery/museums/harvard';
import {vam} from '@pages/Gallery/museums/vam';
import {cleveland} from '@pages/Gallery/museums/cleveland';

type Collection = typeof aic | typeof harvard | typeof vam | typeof cleveland;
const collectionOf: Record<Museum, Collection> = {
  [Museum.AIC]: aic,
  [Museum.HARVARD]: harvard,
  [Museum.VAM]: vam,
  [Museum.CLEVELAND]: cleveland
};

type Collections = {
  readonly pageOfWorks: (asked: GetAllArt) => Result.Async<AllArt, HTTPError>;
  readonly work: (asked: GetArt) => Result.Async<Art, HTTPError>;
  readonly whetherOpen: (museum: Museum, worksOnAWall: number) => Result.Async<Availability, HTTPError>;
  readonly suggestions: (asked: SearchArt) => Result.Async<SearchOptions, HTTPError>;
};

export const collections: Collections = {
  pageOfWorks: ({museum, ...request}) => collectionOf[museum].allArt(request),
  work: ({museum, id}) => collectionOf[museum].art(id),
  whetherOpen: (museum, worksOnAWall) => collectionOf[museum].open(worksOnAWall),
  suggestions: ({museum, ...request}) => collectionOf[museum].searchOptions(request)
};
