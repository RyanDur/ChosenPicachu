import {has, Maybe, maybe} from '@ryandur/sand';
import {
  ClevelandAllArtResponse,
  ClevelandArtResponse,
  ClevelandImage,
  ClevelandRecord,
  ClevelandSearchResponse,
  clevelandSchema
} from './clevelandSchema';
import {decoded, http, queryString} from '@transport';
import {AllArt, Art, Availability, SearchOptions} from '@components/museums/answers';
import {AllArtQuery, SearchOptionsQuery} from '@components/museums/requests';
import {artFields} from '@components/museums/artFields';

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

export type ClevelandSettings = {readonly clevelandDomain: string};

export const cleveland = ({clevelandDomain}: ClevelandSettings) => {
  const searched = ({page, search, size}: AllArtQuery) => http
    .get(`${clevelandDomain}/${queryString.from({
      q: search,
      skip: (page - 1) * size,
      limit: size,
      has_image: 1,
      fields: clevelandFields
    })}`, {cache: 'force-cache'})
    .mBind(decoded.by(clevelandSchema.allArt));

  return {
    allArt: (query: AllArtQuery) => searched(query)
      .map(({info, data}: ClevelandAllArtResponse): AllArt => ({
        pagination: {
          total: info.total,
          limit: query.size,
          totalPages: Math.ceil(info.total / query.size)
        },
        pieces: data.map(toPiece)
      })),

    open: (size: number) => searched({page: 1, size}).map(({data}): Availability => has(data) ? 'open' : 'closed'),

    art: (id: string) => http
      .get(`${clevelandDomain}/${id}${queryString.from({fields: clevelandFields})}`, {cache: 'force-cache'})
      .mBind(decoded.by(clevelandSchema.art))
      .map(({data}: ClevelandArtResponse): Art => toPiece(data)),

    searchOptions: ({search, count}: SearchOptionsQuery) => http
      .get(`${clevelandDomain}/${queryString.from({
        q: search,
        limit: count,
        has_image: 1,
        fields: 'title'
      })}`, {cache: 'force-cache'})
      .mBind(decoded.by(clevelandSchema.search))
      .map(({data}: ClevelandSearchResponse): SearchOptions => data.map(({title}) => title))
  };
};
