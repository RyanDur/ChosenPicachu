import {has, Maybe, maybe} from '@ryandur/sand';
import {
  ClevelandAllArtResponse,
  ClevelandArtResponse,
  ClevelandImage,
  ClevelandRecord,
  ClevelandSearchResponse,
  clevelandSchema
} from './types';
import {limits} from '@pages/Gallery/limits';
import {decoded, environment, http, queryString} from '@transport';
import {AllArt, Art, Availability, SearchOptions} from '@pages/Gallery/museums/types';
import {GetAllArtRequest} from '@pages/Gallery/museums/requests';
import {artFields} from '@pages/Gallery/museums/artFields';

const clevelandFields = ['id', 'title', 'creators', 'tombstone', 'images'].join();

const srcSetCandidates = (image: Maybe<ClevelandImage>): string[] =>
  image.mBind(({url, width: given}) => maybe(given, has).map(width => [`${url} ${width}w`])).orElse([]);

const srcSetOf = ({web, print}: NonNullable<ClevelandRecord['images']>): Maybe<string> =>
  maybe([...srcSetCandidates(maybe(web)), ...srcSetCandidates(maybe(print))].join(', '), has);

const creatorDescriptions = (record: ClevelandRecord): string[] =>
  maybe(record.creators).orElse([]).map(({description}) => description).filter(has);

const artistOf = (record: ClevelandRecord): Maybe<string> =>
  maybe(creatorDescriptions(record).join(', '), has).or(() => maybe(record.tombstone, has));

const toPiece = (record: ClevelandRecord): Art => ({
  id: String(record.id),
  title: record.title,
  ...maybe(record.images).mBind(images => maybe(images.web).or(() => maybe(images.print))
    .map(shown => ({picture: {src: shown.url, ...srcSetOf(images).map(srcSet => ({srcSet})).orElse({})}}))).orElse({}),
  ...artistOf(record).map(artist => artFields.attributed(artist)).orElse({}),
  altText: record.title
});

const searched = ({page, search, size = limits.record}: GetAllArtRequest) => http
  .get(`${environment.clevelandDomain}/${queryString.from({
    q: search,
    skip: (page - 1) * size,
    limit: size,
    has_image: 1,
    fields: clevelandFields
  })}`, {cache: 'force-cache'})
  .mBind(decoded.by(clevelandSchema.allArt));

export const cleveland = {
  allArt: (request: GetAllArtRequest) => searched(request)
    .map(({info, data}: ClevelandAllArtResponse): AllArt => {
      const size = maybe(request.size).orElse(limits.record);
      return {
        pagination: {
          total: info.total,
          limit: size,
          totalPages: Math.ceil(info.total / size)
        },
        pieces: data.map(toPiece)
      };
    }),

  open: () => searched({page: 1}).map(({data}): Availability => has(data) ? 'open' : 'closed'),

  art: (id: string) => http
    .get(`${environment.clevelandDomain}/${id}${queryString.from({fields: clevelandFields})}`, {cache: 'force-cache'})
    .mBind(decoded.by(clevelandSchema.art))
    .map(({data}: ClevelandArtResponse): Art => toPiece(data)),

  searchOptions: (search: string) => http
    .get(`${environment.clevelandDomain}/${queryString.from({
      q: search,
      limit: limits.search,
      has_image: 1,
      fields: 'title'
    })}`, {cache: 'force-cache'})
    .mBind(decoded.by(clevelandSchema.search))
    .map(({data}: ClevelandSearchResponse): SearchOptions => data.map(({title}) => title))
};
