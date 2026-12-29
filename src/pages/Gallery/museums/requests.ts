import {Museum} from '@pages/Gallery/museum';

export type SearchArt = {
  search: string;
  count: number;
  museum: Museum;
};

export type GetAllArt = {
  search?: string;
  page: number;
  size: number;
  museum: Museum;
};

export type GetAllArtRequest = Omit<GetAllArt, 'museum'>;

export type SearchArtRequest = Omit<SearchArt, 'museum'>;

export type GetArt = {
  id: string;
  museum: Museum;
};
