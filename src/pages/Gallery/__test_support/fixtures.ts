import {nanoid} from 'nanoid';
import {faker} from '@faker-js/faker';
import {maybe} from '@ryandur/sand';
import {AICAllArtResponse, AICArt, AICArtResponse, AICSearchResponse} from '@pages/Gallery/museums/aic/aicSchema';
import {
  HarvardAllArtResponse,
  HarvardArtResponse,
  HarvardInfo,
  HarvardPeople,
  HarvardSearchResponse
} from '@pages/Gallery/museums/harvard/harvardSchema';
import {AllArt, Art} from '@pages/Gallery/museums/answers';
import {VAMAllArtResponse, VAMArtResponse} from '@pages/Gallery/museums/vam/vamSchema';
import {
  ClevelandAllArtResponse,
  ClevelandArtResponse,
  ClevelandSearchResponse
} from '@pages/Gallery/museums/cleveland/clevelandSchema';
import {limits} from '@pages/Gallery/limits';
import {environment} from '@transport';

export const pagination = {
  total: 997,
  limit: limits.record,
  offset: 0,
  total_pages: 125,
  next_url: faker.internet.url()
};

export const aicArtResponse: AICAllArtResponse = {
  pagination,
  data: [...Array(pagination.limit)].map((_, index): AICArt => ({
    id: index,
    title: faker.lorem.sentence(),
    image_id: nanoid(),
    artist_display: faker.lorem.sentence(),
    term_titles: faker.lorem.words(faker.number.int({min: 1, max: 6})).split(' ')
  }))
};

export const anAICPiece = (): AICArt => ({
  id: faker.number.int({max: 999_999}),
  title: faker.lorem.words(),
  image_id: nanoid(),
  term_titles: [faker.lorem.words()],
  artist_display: faker.lorem.sentence(),
  thumbnail: {alt_text: faker.lorem.sentence()}
});

export const anAICPieceResponse = (piece: AICArt = anAICPiece()): AICArtResponse => ({data: piece});

export const fromAICPiece = ({data}: AICArtResponse): Art => ({
  id: String(data.id),
  title: data.title,
  picture: {
    src: `${environment.aicPictures}/${data.image_id}/full/843,/0/default.jpg`,
    srcSet: [400, 800, 1200].map(width => `${environment.aicPictures}/${data.image_id}/full/${width},/0/default.jpg ${width}w`).join(', ')
  },
  altText: maybe(data.thumbnail).mBind(thumbnail => maybe(thumbnail.alt_text)).orElse(''),
  artistInfo: data.artist_display
});

export const aicSuggestionsOf = (words: readonly string[]): AICSearchResponse => ({
  pagination: {total: words.length, limit: words.length, total_pages: 1},
  data: words.map(word => ({suggest_autocomplete_all: [{input: [faker.lorem.word()]}, {input: [word]}]}))
});

export const aPiece = (): Art => ({
  id: faker.lorem.word(),
  title: faker.lorem.words(),
  picture: {src: faker.image.url()},
  altText: faker.lorem.sentence(),
  artistInfo: faker.lorem.sentence()
});

export const info: HarvardInfo = {
  totalrecordsperquery: limits.record,
  totalrecords: faker.number.int({max: 9999}),
  pages: faker.number.int({max: 999})
};

export const person = (): HarvardPeople => ({
  role: 'Artist',
  displayname: faker.lorem.word()
});

const harvardToPieceResponse = (_: unknown, index: number): HarvardArtResponse & {primaryimageurl: string} => ({
  id: index,
  title: index === 0 ? null : faker.lorem.sentence(),
  people: [person()],
  primaryimageurl: faker.internet.url()
});

export const harvardPieceResponse = harvardToPieceResponse(undefined, faker.number.int({max: 999}));

export const harvardPiece: Art = {
  id: String(harvardPieceResponse.id),
  title: maybe(harvardPieceResponse.title).orElse('Untitled'),
  picture: {src: harvardPieceResponse.primaryimageurl},
  altText: maybe(harvardPieceResponse.title).orElse('Untitled'),
  artistInfo: maybe(harvardPieceResponse.people).mBind(people => maybe(people[0].displayname)).orElse('')
};

const harvardRecords = [...Array(info.totalrecordsperquery)].map(harvardToPieceResponse);

export const harvardArtResponse: HarvardAllArtResponse = {
  info,
  records: harvardRecords
};
export const options: string[] = faker.helpers.uniqueArray(() => faker.lorem.words(), 3);
export const harvardArtOptions: HarvardSearchResponse = {
  info,
  records: options.map(option => ({title: option}))
};
const vamInfo = {record_count: 500, pages: 42, page_size: limits.record};
const vamSearchRecords = [...Array(vamInfo.page_size)].map((_, index) => ({
  systemNumber: `O${index}`,
  _primaryTitle: index === 0 ? '' : faker.lorem.words(),
  objectType: faker.lorem.word(),
  _primaryMaker: {name: faker.person.fullName()},
  _images: {_iiif_image_base_url: `https://framemark.vam.ac.uk/collections/${faker.lorem.word()}${index}/`}
}));
export const vamArtResponse: VAMAllArtResponse = {info: vamInfo, records: vamSearchRecords};
export const fromVAMArt: AllArt = {
  pagination: {
    total: vamInfo.record_count,
    limit: vamInfo.page_size,
    totalPages: vamInfo.pages
  },
  pieces: vamSearchRecords.map(record => ({
    id: record.systemNumber,
    title: record._primaryTitle || record.objectType,
    picture: {
      src: `${record._images._iiif_image_base_url}full/!800,800/0/default.jpg`,
      srcSet: [400, 800, 1200].map(size => `${record._images._iiif_image_base_url}full/!${size},${size}/0/default.jpg ${size}w`).join(', ')
    },
    artistInfo: record._primaryMaker.name,
    altText: record._primaryTitle || record.objectType
  }))
};
const vamPieceRecord = {
  systemNumber: `O${faker.number.int({min: 1, max: 1000})}`,
  objectType: faker.lorem.word(),
  titles: [{title: faker.lorem.words()}],
  artistMakerPerson: [{name: {text: faker.person.fullName()}}],
  images: [faker.lorem.word()]
};
export const vamPieceResponse: VAMArtResponse = {record: vamPieceRecord};
export const fromVAMToPiece: Art = {
  id: vamPieceRecord.systemNumber,
  title: vamPieceRecord.titles[0].title,
  picture: {src: `${environment.vamPictures}/${vamPieceRecord.images[0]}/full/!2000,2000/0/default.jpg`},
  artistInfo: vamPieceRecord.artistMakerPerson[0].name.text,
  altText: vamPieceRecord.titles[0].title
};
const vamOptionNumbers = faker.helpers.uniqueArray(() => faker.lorem.word(), options.length);
export const vamArtOptions: VAMAllArtResponse = {
  info: vamInfo,
  records: options.map((title, at) => ({
    systemNumber: vamOptionNumbers[at],
    _primaryTitle: title,
    objectType: faker.lorem.word()
  }))
};

export const fromAICArt: AllArt = {
  pagination: {
    total: aicArtResponse.pagination.total,
    limit: aicArtResponse.pagination.limit,
    totalPages: aicArtResponse.pagination.total_pages
  },
  pieces: aicArtResponse.data.map(piece => ({
    id: String(piece.id),
    title: piece.title,
    picture: {
      src: `${environment.aicPictures}/${piece.image_id}/full/800,/0/default.jpg`,
      srcSet: [400, 800, 1200].map(width => `${environment.aicPictures}/${piece.image_id}/full/${width},/0/default.jpg ${width}w`).join(', ')
    },
    artistInfo: piece.artist_display,
    altText: piece.term_titles.join(' ')
  }))
};
export const fromHarvardArt: AllArt = {
  pagination: {
    total: harvardArtResponse.info.totalrecords,
    limit: harvardArtResponse.info.totalrecordsperquery,
    totalPages: harvardArtResponse.info.pages
  },
  pieces: harvardRecords.map(piece => ({
    id: String(piece.id),
    title: maybe(piece.title).orElse('Untitled'),
    picture: {src: piece.primaryimageurl},
    artistInfo: maybe(piece.people).mBind(people => maybe(people[0].displayname)).orElse(''),
    altText: maybe(piece.title).orElse('Untitled')
  }))
};

const clevelandRecords = [...Array(limits.record)].map((_, index) => ({
  id: 1000 + index,
  title: faker.lorem.words(),
  creators: [{description: faker.person.fullName()}],
  tombstone: faker.lorem.sentence(),
  images: {
    web: {url: faker.internet.url(), width: '630', height: '893'},
    print: {url: faker.internet.url(), width: '2398', height: '3400'}
  }
}));
export const clevelandArtResponse: ClevelandAllArtResponse = {info: {total: 82}, data: clevelandRecords};
export const fromClevelandArt: AllArt = {
  pagination: {total: 82, limit: limits.record, totalPages: Math.ceil(82 / limits.record)},
  pieces: clevelandRecords.map(record => ({
    id: String(record.id),
    title: record.title,
    picture: {src: record.images.web.url, srcSet: `${record.images.web.url} 630w, ${record.images.print.url} 2398w`},
    artistInfo: record.creators[0].description,
    altText: record.title
  }))
};
const clevelandPieceRecord = {
  id: 94979,
  title: faker.lorem.words(),
  creators: [],
  tombstone: faker.lorem.sentence(),
  images: {web: {url: faker.internet.url(), width: '600', height: '400'}}
};
export const clevelandPieceResponse: ClevelandArtResponse = {data: clevelandPieceRecord};
export const fromClevelandToPiece: Art = {
  id: '94979',
  title: clevelandPieceRecord.title,
  picture: {src: clevelandPieceRecord.images.web.url, srcSet: `${clevelandPieceRecord.images.web.url} 600w`},
  artistInfo: clevelandPieceRecord.tombstone,
  altText: clevelandPieceRecord.title
};
const clevelandPrintOnlyRecord = {
  id: 94980,
  title: faker.lorem.words(),
  creators: [],
  images: {web: null, print: {url: faker.internet.url(), width: '2398', height: '3400'}}
};
export const clevelandPrintOnlyResponse: ClevelandArtResponse = {data: clevelandPrintOnlyRecord};
export const fromClevelandPrintOnly: Art = {
  id: '94980',
  title: clevelandPrintOnlyRecord.title,
  picture: {src: clevelandPrintOnlyRecord.images.print.url, srcSet: `${clevelandPrintOnlyRecord.images.print.url} 2398w`},
  altText: clevelandPrintOnlyRecord.title
};
export const clevelandArtOptions: ClevelandSearchResponse = {data: options.map(title => ({title}))};
export const aicArtOptions = aicSuggestionsOf(options);
