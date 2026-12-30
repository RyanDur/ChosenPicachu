import {
  HarvardAllArtResponse,
  HarvardArtResponse,
  HarvardSearchResponse,
  harvardSchema
} from '@components/museums/harvard/harvardSchema';
import {has, maybe} from '@ryandur/sand';
import {queryString} from '@transport';
import {AllArt, Art, Availability, SearchOptions} from '@components/museums/answers';
import {decoded} from '@transport';
import {http} from '@transport';
import {AllArtQuery, SearchOptionsQuery} from '@components/museums/requests';
import {artFields} from '@components/museums/artFields';

const fields = ['id', 'title', 'people', 'primaryimageurl'].join();
const withImages = (search?: string) =>
  [has(search) && `(${search})`, 'imagepermissionlevel:0', '_exists_:primaryimageurl'].filter(Boolean).join(' AND ');

const harvardArtToArt = (record: HarvardArtResponse): Art => ({
  id: String(record.id),
  title: maybe(record.title).orElse('Untitled'),
  ...artFields.pictured(record.primaryimageurl),
  ...maybe(record.people).mBind(people => maybe(people.find(person => person.role === 'Artist')))
    .map(artist => artFields.attributed(artist.displayname)).orElse({}),
  altText: maybe(record.title).orElse('Untitled')
});

export type HarvardSettings = {readonly harvardDomain: string; readonly harvardAPIKey: string};

export const harvard = ({harvardDomain, harvardAPIKey}: HarvardSettings) => {
  const baseQueryString = {fields, apikey: harvardAPIKey};

  const searched = ({page, search, size}: AllArtQuery) => http
    .get(`${harvardDomain}${queryString.from({
      q: withImages(search),
      page,
      size, ...baseQueryString
    })}`, {cache: 'force-cache'})
    .mBind(decoded.by(harvardSchema.allArt));

  return {
    allArt: (query: AllArtQuery) => searched(query)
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
      .get(`${harvardDomain}/${id}${queryString.from(baseQueryString)}`, {cache: 'force-cache'})
      .mBind(decoded.by(harvardSchema.art))
      .map(harvardArtToArt),

    searchOptions: ({search, count}: SearchOptionsQuery) => http
      .get(`${harvardDomain}${queryString.from({
        title: search,
        fields: 'title',
        apikey: harvardAPIKey,
        size: count
      })}`, {cache: 'force-cache'})
      .mBind(decoded.by(harvardSchema.search))
      .map(({records}: HarvardSearchResponse): SearchOptions =>
        records.map(({title}) => title))
  };
};
