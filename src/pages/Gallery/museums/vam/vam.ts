import {
  VAMAllArtResponse,
  VAMArtResponse,
  VAMSearchRecord,
  vamSchema
} from '@pages/Gallery/museums/vam/types';
import {limits} from '@pages/Gallery/limits';
import {maybe} from '@ryandur/sand';
import {environment, queryString} from '@transport';
import {AllArt, Art, Door, SearchOptions} from '@pages/Gallery/museums/types';
import {decoded} from '@transport';
import {http} from '@transport';
import {GetAllArtRequest} from '@pages/Gallery/museums/requests';
import {artFields} from '@pages/Gallery/museums/artFields';

const iiifImage = (base: string, size: number) => `${base}full/!${size},${size}/0/default.jpg`;

const iiifSrcSet = (base: string) =>
  [400, 800, 1200].map(size => `${iiifImage(base, size)} ${size}w`).join(', ');

const vamRecordToArt = (record: VAMSearchRecord): Art => ({
  id: record.systemNumber,
  title: record._primaryTitle || 'Untitled',
  ...maybe(record._images).mBind(({_iiif_image_base_url: base}) => maybe(base)).map(base => ({
    picture: {src: iiifImage(base, 800), srcSet: iiifSrcSet(base)}
  })).orElse({}),
  ...maybe(record._primaryMaker).map(maker => artFields.attributed(maker.name)).orElse({}),
  altText: record._primaryTitle || 'Untitled'
});

const titleOf = ({titles, objectType}: VAMArtResponse['record']): string =>
  maybe(titles).mBind(all => maybe(all[0])).mBind(first => maybe(first.title)).orElse(objectType);

const tipuSultan = '2009BY1329';

export const vam = {
  allArt: ({page, search, size = limits.record}: GetAllArtRequest) => http
    .get(`${environment.vamDomain}/objects/search${queryString.from({
      q: search,
      page,
      page_size: size,
      images_exist: true
    })}`, {cache: 'force-cache'})
    .mBind(decoded.by(vamSchema.allArt))
    .map(({info, records}: VAMAllArtResponse): AllArt => ({
      pagination: {
        total: info.record_count,
        limit: info.page_size,
        totalPages: info.pages
      },
      pieces: records.map(vamRecordToArt)
    })),

  open: () => http.get(`${environment.vamPictures}/${tipuSultan}/info.json`, {cache: 'force-cache'}).map((): Door => 'open'),

  art: (id: string) => http
    .get(`${environment.vamDomain}/museumobject/${id}`, {cache: 'force-cache'})
    .mBind(decoded.by(vamSchema.art))
    .map(({record}: VAMArtResponse): Art => ({
      id: record.systemNumber,
      title: titleOf(record),
      ...maybe(record.images).mBind(images => maybe(images[0]))
        .map(first => ({picture: {src: iiifImage(`https://framemark.vam.ac.uk/collections/${first}/`, 2000)}})).orElse({}),
      ...maybe(record.artistMakerPerson).mBind(makers => maybe(makers[0]))
        .map(maker => artFields.attributed(maker.name.text)).orElse({}),
      altText: titleOf(record)
    })),

  searchOptions: (search: string) => http
    .get(`${environment.vamDomain}/objects/search${queryString.from({
      q: search,
      page_size: limits.search
    })}`, {cache: 'force-cache'})
    .mBind(decoded.by(vamSchema.allArt))
    .map(({records}: VAMAllArtResponse): SearchOptions => records.map(({_primaryTitle}) => _primaryTitle))
};
