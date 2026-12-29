import {Result} from '@ryandur/sand';
import {Museum} from '@components/museums/museum';
import {GetAllArt, GetArt, GetAvailability, SearchArt} from '@components/museums/requests';
import {AllArt, Art, Availability, SearchOptions} from '@components/museums/answers';
import {HTTPError} from '@transport';
import {aic} from '@components/museums/aic';
import {harvard} from '@components/museums/harvard';
import {vam} from '@components/museums/vam';
import {cleveland} from '@components/museums/cleveland';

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
  readonly whetherOpen: (asked: GetAvailability) => Result.Async<Availability, HTTPError>;
  readonly suggestions: (asked: SearchArt) => Result.Async<SearchOptions, HTTPError>;
};

export const collections: Collections = {
  pageOfWorks: ({museum, ...request}) => collectionOf[museum].allArt(request),
  work: ({museum, id}) => collectionOf[museum].art(id),
  whetherOpen: ({museum, worksOnAWall}) => collectionOf[museum].open(worksOnAWall),
  suggestions: ({museum, ...request}) => collectionOf[museum].searchOptions(request)
};
