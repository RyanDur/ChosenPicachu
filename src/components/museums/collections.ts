import {Result} from '@ryandur/sand';
import {Museum} from '@components/museums/museum';
import {AllArtRequest, ArtRequest, AvailabilityRequest, SearchOptionsRequest} from '@components/museums/requests';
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
  readonly pageOfWorks: (asked: AllArtRequest) => Result.Async<AllArt, HTTPError>;
  readonly work: (asked: ArtRequest) => Result.Async<Art, HTTPError>;
  readonly whetherOpen: (asked: AvailabilityRequest) => Result.Async<Availability, HTTPError>;
  readonly suggestions: (asked: SearchOptionsRequest) => Result.Async<SearchOptions, HTTPError>;
};

export const collections: Collections = {
  pageOfWorks: ({museum, ...query}) => collectionOf[museum].allArt(query),
  work: ({museum, id}) => collectionOf[museum].art(id),
  whetherOpen: ({museum, wallWorkCount}) => collectionOf[museum].open(wallWorkCount),
  suggestions: ({museum, ...query}) => collectionOf[museum].searchOptions(query)
};
