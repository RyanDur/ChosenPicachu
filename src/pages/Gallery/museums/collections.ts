import {Result} from '@ryandur/sand';
import {Museum} from '@pages/Gallery/museum';
import {GetAllArt, GetArt, SearchArt} from '@pages/Gallery/museums/requests';
import {AllArt, Art, Availability, SearchOptions} from '@pages/Gallery/museums/answers';
import {HTTPError} from '@transport';
import {aic} from '@pages/Gallery/museums/aic';
import {harvard} from '@pages/Gallery/museums/harvard';
import {vam} from '@pages/Gallery/museums/vam';
import {cleveland} from '@pages/Gallery/museums/cleveland';

type ArtResource = typeof aic | typeof harvard | typeof vam | typeof cleveland;
const resources: Record<Museum, ArtResource> = {
  [Museum.AIC]: aic,
  [Museum.HARVARD]: harvard,
  [Museum.VAM]: vam,
  [Museum.CLEVELAND]: cleveland
};
const fromMuseum = <T>(museum: Museum, func: (resource: ArtResource) => Result.Async<T, HTTPError>) =>
  func(resources[museum]);

export const collections = {
  getAll: ({museum, ...request}: GetAllArt): Result.Async<AllArt, HTTPError> =>
    fromMuseum(museum, resource => resource.allArt(request)),

  get: ({museum, id}: GetArt): Result.Async<Art, HTTPError> =>
    fromMuseum(museum, resource => resource.art(id)),

  open: (museum: Museum, size: number): Result.Async<Availability, HTTPError> =>
    fromMuseum(museum, resource => resource.open(size)),

  search: ({museum, ...request}: SearchArt): Result.Async<SearchOptions, HTTPError> =>
    fromMuseum(museum, resource => resource.searchOptions(request))
};
