import {
  AICAllArtResponse,
  AICArt,
  AICArtResponse,
  AICSearchResponse,
  aicSchema
} from '@components/museums/aic/aicSchema';
import {queryString} from '@transport';
import {maybe, Maybe} from '@ryandur/sand';
import {AllArt, Art, Availability, SearchOptions} from '@components/museums/answers';
import {decoded} from '@transport';
import {http} from '@transport';
import {AllArtQuery, SearchOptionsQuery} from '@components/museums/requests';
import {artFields} from '@components/museums/artFields';

const fields = ['id', 'title', 'image_id', 'artist_display', 'term_titles', 'thumbnail'];

const aSundayOnLaGrandeJatte = '2d484387-2509-5e8e-2c43-22f9981972eb';

export type AICSettings = {readonly aicDomain: string; readonly aicPictures: string};

export const aic = ({aicDomain, aicPictures}: AICSettings) => {
  const iiif = (imageId: string) => `${aicPictures}/${imageId}`;

  const aicImage = (imageId: string, width: number) =>
    `${iiif(imageId)}/full/${width},/0/default.jpg`;

  const aicSrcSet = (imageId: string) =>
    [400, 800, 1200].map(width => `${aicImage(imageId, width)} ${width}w`).join(', ');

  const pictured = (imageId: Maybe<string>, width: number): Pick<Art, 'picture'> =>
    imageId.map(id => ({picture: {src: aicImage(id, width), srcSet: aicSrcSet(id)}})).orElse({});

  const aicToPiece = (width: number) => (piece: AICArt): Art => ({
    id: String(piece.id),
    title: piece.title,
    ...pictured(maybe(piece.image_id), width),
    ...artFields.attributed(piece.artist_display),
    altText: maybe(piece.thumbnail).mBind(thumbnail => maybe(thumbnail.alt_text)).orElse(piece.term_titles.join(' '))
  });

  return {
    allArt: ({page, search, size}: AllArtQuery) => http
      .get(`${aicDomain}/search${queryString.from({
        q: search,
        'query[exists][field]': 'image_id',
        fields,
        page,
        limit: size
      })}`, {cache: 'force-cache'})
      .mBind(decoded.by(aicSchema.allArt))
      .map(({pagination, data}: AICAllArtResponse): AllArt => ({
        pagination: {
          total: pagination.total,
          limit: pagination.limit,
          totalPages: pagination.total_pages
        },
        pieces: data.map(aicToPiece(800))
      })),

    open: () => http.get(`${iiif(aSundayOnLaGrandeJatte)}/info.json`, {cache: 'force-cache'}).map((): Availability => 'open'),

    art: (id: string) => http
      .get(`${aicDomain}/${id}${queryString.from({fields})}`, {cache: 'force-cache'})
      .mBind(decoded.by(aicSchema.art))
      .map(({data}: AICArtResponse): Art => aicToPiece(843)(data)),

    searchOptions: ({search, count}: SearchOptionsQuery) => http
      .get(`${aicDomain}/search${queryString.from({
        'query[term][title]': search,
        fields: 'suggest_autocomplete_all',
        limit: count
      })}`, {cache: 'force-cache'})
      .mBind(decoded.by(aicSchema.search))
      .map(({data}: AICSearchResponse): SearchOptions => data
        .map(({suggest_autocomplete_all}) => suggest_autocomplete_all[1])
        .flatMap(option => option.input))
  };
};
