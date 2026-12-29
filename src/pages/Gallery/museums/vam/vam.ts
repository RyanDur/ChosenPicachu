import {
  VAMAllArtResponse,
  VAMArtResponse,
  VAMSearchRecord,
  vamSchema
} from '@pages/Gallery/museums/vam/types';
import {limits} from '@pages/Gallery/limits';
import {asyncSuccess, has, Maybe, maybe, nothing, some} from '@ryandur/sand';
import {environment, queryString} from '@transport';
import {AllArt, Art, Availability, SearchOptions} from '@pages/Gallery/museums/types';
import {decoded} from '@transport';
import {http} from '@transport';
import {GetAllArtRequest} from '@pages/Gallery/museums/requests';
import {artFields} from '@pages/Gallery/museums/artFields';

const iiifImage = (base: string, size: number) => `${base}full/!${size},${size}/0/default.jpg`;

const iiifSrcSet = (base: string) =>
  [400, 800, 1200].map(size => `${iiifImage(base, size)} ${size}w`).join(', ');

const plainText = (words: string): string => words.replace(/<\/?i>/g, '').trim();

const nameOf = ({title, objectType = ''}: {title: string; objectType?: string}): string =>
  plainText(title) || plainText(objectType) || 'Untitled';

const nameOnTheWall = ({_primaryTitle: title, objectType}: VAMSearchRecord): string => nameOf({title, objectType});

const nameOfPiece = ({titles, objectType}: VAMArtResponse['record']): string =>
  nameOf({title: maybe(titles).mBind(all => maybe(all[0])).map(({title}) => title).orElse(''), objectType});

const vamRecordToArt = (record: VAMSearchRecord): Art => ({
  id: record.systemNumber,
  title: nameOnTheWall(record),
  ...maybe(record._images).mBind(({_iiif_image_base_url: base}) => maybe(base)).map(base => ({
    picture: {src: iiifImage(base, 800), srcSet: iiifSrcSet(base)}
  })).orElse({}),
  ...maybe(record._primaryMaker).map(maker => artFields.attributed(maker.name)).orElse({}),
  altText: nameOnTheWall(record)
});

const tipuSultan = '2009BY1329';

const worksFound = ({page, search, size = limits.record}: GetAllArtRequest) => http
  .get(`${environment.vamDomain}/objects/search${queryString.from({
    q: search,
    page,
    page_size: size,
    images_exist: true
  })}`, {cache: 'force-cache'})
  .mBind(decoded.by(vamSchema.allArt));

const inQuotationMarks = (words: string): Maybe<string> =>
  words.includes('"') || words.trim() === '' ? nothing() : some(`"${words}"`);

// the V&A counts no works for some of its own titles, such as "Charles Kemble as Romeo", outside quotation marks
const askedInQuotationMarks = (request: GetAllArtRequest, noWorks: VAMAllArtResponse) => maybe(request.search)
  .mBind(inQuotationMarks)
  .map(search => worksFound({...request, search}).or(() => asyncSuccess(noWorks)))
  .orElse(asyncSuccess(noWorks));

export const vam = {
  allArt: (request: GetAllArtRequest) => worksFound(request)
    .mBind(answer => answer.info.record_count === 0 ? askedInQuotationMarks(request, answer) : asyncSuccess(answer))
    .map(({info, records}: VAMAllArtResponse): AllArt => ({
      pagination: {
        total: info.record_count,
        limit: info.page_size,
        totalPages: info.pages
      },
      pieces: records.map(vamRecordToArt)
    })),

  open: () => http.get(`${environment.vamPictures}/${tipuSultan}/info.json`, {cache: 'force-cache'}).map((): Availability => 'open'),

  art: (id: string) => http
    .get(`${environment.vamDomain}/museumobject/${id}`, {cache: 'force-cache'})
    .mBind(decoded.by(vamSchema.art))
    .map(({record}: VAMArtResponse): Art => ({
      id: record.systemNumber,
      title: nameOfPiece(record),
      ...maybe(record.images).mBind(images => maybe(images[0]))
        .map(first => ({picture: {src: iiifImage(`${environment.vamPictures}/${first}/`, 2000)}})).orElse({}),
      ...maybe(record.artistMakerPerson).mBind(makers => maybe(makers[0]))
        .map(maker => artFields.attributed(maker.name.text)).orElse({}),
      altText: nameOfPiece(record)
    })),

  searchOptions: (search: string) => http
    .get(`${environment.vamDomain}/objects/search${queryString.from({
      q: search,
      page_size: limits.search,
      images_exist: true
    })}`, {cache: 'force-cache'})
    .mBind(decoded.by(vamSchema.allArt))
    .map(({records}: VAMAllArtResponse): SearchOptions => records
      .map(({_primaryTitle}) => plainText(_primaryTitle))
      .filter(has))
};
