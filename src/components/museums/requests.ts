import {Museum} from '@components/museums/museum';

export type SearchOptionsRequest = {
  search: string;
  count: number;
  museum: Museum;
};

export type AllArtRequest = {
  search?: string;
  page: number;
  size: number;
  museum: Museum;
};

export type AllArtQuery = Omit<AllArtRequest, 'museum'>;

export type SearchOptionsQuery = Omit<SearchOptionsRequest, 'museum'>;

export type AvailabilityRequest = {
  museum: Museum;
  wallWorkCount: number;
};

export type ArtRequest = {
  id: string;
  museum: Museum;
};
