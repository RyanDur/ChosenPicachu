import {nanoid} from 'nanoid';
import {faker} from '@faker-js/faker';
import {AICAllArtResponse, AICArt, AICArtResponse, AICSearchResponse} from '@components/museums/aic/aicSchema';
import {
  HarvardAllArtResponse,
  HarvardArtResponse,
  HarvardInfo,
  HarvardPeople,
  HarvardSearchResponse
} from '@components/museums/harvard/harvardSchema';
import {VAMAllArtResponse, VAMArtResponse} from '@components/museums/vam/vamSchema';
import {
  ClevelandAllArtResponse,
  ClevelandArtResponse,
  ClevelandSearchResponse
} from '@components/museums/cleveland/clevelandSchema';
import {suggestedTitles} from './suggestedTitles';

const worksOnAPage = 8;

const pagination = {
  total: 997,
  limit: worksOnAPage,
  offset: 0,
  total_pages: 125,
  next_url: faker.internet.url()
};

const aicAllArt = {
  pagination,
  data: [...Array(pagination.limit)].map((_, index): AICArt => ({
    id: index,
    title: faker.lorem.sentence(),
    image_id: nanoid(),
    artist_display: faker.lorem.sentence(),
    term_titles: faker.lorem.words(faker.number.int({min: 1, max: 6})).split(' ')
  }))
} satisfies AICAllArtResponse;

const anAICPiece = (): AICArt => ({
  id: faker.number.int({max: 999_999}),
  title: faker.lorem.words(),
  image_id: nanoid(),
  term_titles: [faker.lorem.words()],
  artist_display: faker.lorem.sentence(),
  thumbnail: {alt_text: faker.lorem.sentence()}
});

const person = (): HarvardPeople => ({
  role: 'Artist',
  displayname: faker.lorem.word()
});

const harvardRecord = (_: unknown, index: number): HarvardArtResponse & {primaryimageurl: string} => ({
  id: index,
  title: index === 0 ? null : faker.lorem.sentence(),
  people: [person()],
  primaryimageurl: faker.internet.url()
});

const harvardInfo: HarvardInfo = {
  totalrecordsperquery: worksOnAPage,
  totalrecords: faker.number.int({max: 9999}),
  pages: faker.number.int({max: 999})
};

const harvardPiece = harvardRecord(undefined, faker.number.int({max: 999}));

const harvardAllArt = {
  info: harvardInfo,
  records: [...Array(harvardInfo.totalrecordsperquery)].map(harvardRecord)
} satisfies HarvardAllArtResponse;

const harvardSuggestions: HarvardSearchResponse = {
  info: harvardInfo,
  records: suggestedTitles.map(title => ({title}))
};

const vamInfo = {record_count: 500, pages: 42, page_size: worksOnAPage};

const vamSearchRecords = [...Array(vamInfo.page_size)].map((_, index) => ({
  systemNumber: `O${index}`,
  _primaryTitle: index === 0 ? '' : faker.lorem.words(),
  objectType: faker.lorem.word(),
  _primaryMaker: {name: faker.person.fullName()},
  _images: {_iiif_image_base_url: `https://framemark.vam.ac.uk/collections/${faker.lorem.word()}${index}/`}
}));

const vamAllArt = {info: vamInfo, records: vamSearchRecords} satisfies VAMAllArtResponse;

const vamPiece = {
  record: {
    systemNumber: `O${faker.number.int({min: 1, max: 1000})}`,
    objectType: faker.lorem.word(),
    titles: [{title: faker.lorem.words()}],
    artistMakerPerson: [{name: {text: faker.person.fullName()}}],
    images: [faker.lorem.word()]
  }
} satisfies VAMArtResponse;

const vamSuggestionNumbers = faker.helpers.uniqueArray(() => faker.lorem.word(), suggestedTitles.length);

const vamSuggestions: VAMAllArtResponse = {
  info: vamInfo,
  records: suggestedTitles.map((title, at) => ({
    systemNumber: vamSuggestionNumbers[at],
    _primaryTitle: title,
    objectType: faker.lorem.word()
  }))
};

const clevelandRecords = [...Array(worksOnAPage)].map((_, index) => ({
  id: 1000 + index,
  title: faker.lorem.words(),
  creators: [{description: faker.person.fullName()}],
  tombstone: faker.lorem.sentence(),
  images: {
    web: {url: faker.internet.url(), width: '630', height: '893'},
    print: {url: faker.internet.url(), width: '2398', height: '3400'}
  }
}));

const clevelandAllArt = {info: {total: 82}, data: clevelandRecords} satisfies ClevelandAllArtResponse;

const clevelandPiece = {
  data: {
    id: 94979,
    title: faker.lorem.words(),
    creators: [],
    tombstone: faker.lorem.sentence(),
    images: {web: {url: faker.internet.url(), width: '600', height: '400'}}
  }
} satisfies ClevelandArtResponse;

const clevelandPrintOnly = {
  data: {
    id: 94980,
    title: faker.lorem.words(),
    creators: [],
    images: {web: null, print: {url: faker.internet.url(), width: '2398', height: '3400'}}
  }
} satisfies ClevelandArtResponse;

const clevelandSuggestions: ClevelandSearchResponse = {data: suggestedTitles.map(title => ({title}))};

const aicSuggestionsFor = (words: readonly string[]): AICSearchResponse => ({
  pagination: {total: words.length, limit: words.length, total_pages: 1},
  data: words.map(word => ({suggest_autocomplete_all: [{input: [faker.lorem.word()]}, {input: [word]}]}))
});

export const museumResponses = {
  aic: {
    allArt: aicAllArt,
    pieceAnswer: (piece: AICArt = anAICPiece()): AICArtResponse => ({data: piece}),
    suggestionsFor: aicSuggestionsFor,
    suggestions: aicSuggestionsFor(suggestedTitles)
  },
  cleveland: {
    allArt: clevelandAllArt,
    piece: clevelandPiece,
    printOnly: clevelandPrintOnly,
    suggestions: clevelandSuggestions
  },
  harvard: {allArt: harvardAllArt, piece: harvardPiece, suggestions: harvardSuggestions},
  vam: {allArt: vamAllArt, piece: vamPiece, suggestions: vamSuggestions}
};
