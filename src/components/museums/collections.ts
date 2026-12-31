import {Result} from '@ryandur/sand';
import {Museum} from '@components/museums/museum';
import {AllArtRequest, ArtRequest, AvailabilityRequest, SearchOptionsRequest} from '@components/museums/requests';
import {AllArt, Art, Availability, SearchOptions} from '@components/museums/answers';
import {HTTPError} from '@transport';
import {aic, AICSettings} from '@components/museums/aic';
import {harvard, HarvardSettings} from '@components/museums/harvard';
import {vam, VAMSettings} from '@components/museums/vam';
import {cleveland, ClevelandSettings} from '@components/museums/cleveland';

type MuseumsSettings = AICSettings & HarvardSettings & VAMSettings & ClevelandSettings;

type Collection = ReturnType<typeof aic | typeof harvard | typeof vam | typeof cleveland>;

export type Collections = {
  readonly pageOfWorks: (asked: AllArtRequest) => Result.Async<AllArt, HTTPError>;
  readonly work: (asked: ArtRequest) => Result.Async<Art, HTTPError>;
  readonly availabilityOf: (asked: AvailabilityRequest) => Result.Async<Availability, HTTPError>;
  readonly suggestions: (asked: SearchOptionsRequest) => Result.Async<SearchOptions, HTTPError>;
};

export const collections = (settings: MuseumsSettings): Collections => {
  const collectionOf: Record<Museum, Collection> = {
    [Museum.AIC]: aic(settings),
    [Museum.HARVARD]: harvard(settings),
    [Museum.VAM]: vam(settings),
    [Museum.CLEVELAND]: cleveland(settings)
  };
  return {
    pageOfWorks: ({museum, ...query}) => collectionOf[museum].allArt(query),
    work: ({museum, id}) => collectionOf[museum].art(id),
    availabilityOf: ({museum, wallWorkCount}) => collectionOf[museum].open(wallWorkCount),
    suggestions: ({museum, ...query}) => collectionOf[museum].searchOptions(query)
  };
};
