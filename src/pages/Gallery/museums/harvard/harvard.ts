import {
  HarvardAllArtResponse,
  HarvardArtResponse,
  HarvardSearchResponse,
  harvardSchema
} from '@pages/Gallery/museums/harvard/harvardSchema';
import {has, maybe} from '@ryandur/sand';
import {environment, queryString} from '@transport';
import {AllArt, Art, Availability, SearchOptions} from '@pages/Gallery/museums/answers';
import {decoded} from '@transport';
import {http} from '@transport';
import {GetAllArtRequest, SearchArtRequest} from '@pages/Gallery/museums/requests';
import {artFields} from '@pages/Gallery/museums/artFields';

const fields = ['id', 'title', 'people', 'primaryimageurl'].join();
const baseQueryString = {
  fields, apikey: environment.harvardAPIKey
};
const withImages = (search?: string) =>
  [has(search) && `(${search})`, 'imagepermissionlevel:0', '_exists_:primaryimageurl'].filter(Boolean).join(' AND ');

const searched = ({page, search, size}: GetAllArtRequest) => http
  .get(`${environment.harvardDomain}${queryString.from({
    q: withImages(search),
    page,
    size, ...baseQueryString
  })}`, {cache: 'force-cache'})
  .mBind(decoded.by(harvardSchema.allArt));

export const harvard = {
  allArt: (request: GetAllArtRequest) => searched(request)
    .map(({info, records}: HarvardAllArtResponse): AllArt => ({
      pagination: {
        total: info.totalrecords,
        limit: info.totalrecordsperquery,
        totalPages: info.pages
      },
      pieces: records.map(harvardArtToArt)
    })),

  open: (size: number) => searched({page: 1, size}).map(({records}): Availability => has(records) ? 'open' : 'closed'),

  art: (id: string) => http
    .get(`${environment.harvardDomain}/${id}${queryString.from(baseQueryString)}`, {cache: 'force-cache'})
    .mBind(decoded.by(harvardSchema.art))
    .map(harvardArtToArt),

  searchOptions: ({search, count}: SearchArtRequest) => http
    .get(`${environment.harvardDomain}${queryString.from({
      title: search,
      fields: 'title',
      apikey: environment.harvardAPIKey,
      size: count
    })}`, {cache: 'force-cache'})
    .mBind(decoded.by(harvardSchema.search))
    .map(({records}: HarvardSearchResponse): SearchOptions =>
      records.map(({title}) => title))
};

const harvardArtToArt = (record: HarvardArtResponse): Art => ({
  id: String(record.id),
  title: maybe(record.title).orElse('Untitled'),
  ...artFields.pictured(record.primaryimageurl),
  ...maybe(record.people).mBind(people => maybe(people.find(person => person.role === 'Artist')))
    .map(artist => artFields.attributed(artist.displayname)).orElse({}),
  altText: maybe(record.title).orElse('Untitled')
});
