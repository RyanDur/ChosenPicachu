import {faker} from '@faker-js/faker';
import {AICAllArtResponse, AICArt, AICArtResponse, AICSearchResponse} from '@components/museums/aic/aicSchema';
import {
  HarvardAllArtResponse,
  HarvardArtResponse,
  HarvardInfo,
  HarvardSearchResponse
} from '@components/museums/harvard/harvardSchema';
import {VAMAllArtResponse, VAMArtResponse} from '@components/museums/vam/vamSchema';
import {
  ClevelandAllArtResponse,
  ClevelandArtResponse,
  ClevelandSearchResponse
} from '@components/museums/cleveland/clevelandSchema';
import {suggestedTitles} from './suggestedTitles';

const worksPerPage = 8;

const pagination = {
  total: 997,
  limit: worksPerPage,
  offset: 0,
  total_pages: 125,
  next_url: faker.internet.url()
};

const aicDescriptions: readonly Pick<AICArt, 'image_id' | 'term_titles' | 'thumbnail'>[] = [
  {image_id: 'park', thumbnail: {alt_text: 'A crowded park by a river'}, term_titles: ['oil on canvas', 'Pointillism']},
  {image_id: 'pastel', thumbnail: null, term_titles: ['graphite', 'pastel']},
  {image_id: 'oranges', thumbnail: {alt_text: 'A bowl of oranges'}, term_titles: ['still life']},
  {image_id: 'woodblock', thumbnail: null, term_titles: ['woodblock print']},
  {image_id: 'dancers', thumbnail: {alt_text: 'Two dancers at a mirror'}, term_titles: ['charcoal', 'dance']},
  {image_id: 'horse', thumbnail: null, term_titles: ['bronze', 'horse']},
  {image_id: 'bridge', thumbnail: {alt_text: 'Snow on a stone bridge'}, term_titles: ['winter']},
  {image_id: 'street', thumbnail: null, term_titles: ['photograph', 'street', 'night']}
];

const aicAllArt = {
  pagination,
  data: aicDescriptions.map((description, index): AICArt => ({
    id: index,
    title: faker.lorem.sentence(),
    artist_display: faker.lorem.sentence(),
    ...description
  }))
} satisfies AICAllArtResponse;

const aicPiece: AICArtResponse = {data: {
  id: 27992,
  title: faker.lorem.words(),
  image_id: 'lighthouse',
  term_titles: ['oil on canvas'],
  artist_display: faker.lorem.sentence(),
  thumbnail: {alt_text: 'A lighthouse in fog'}
}};

type HarvardWork = {readonly title: string | null; readonly artist: string};

const harvardRecord = (
  {title, artist}: HarvardWork, id: number
): HarvardArtResponse & {primaryimageurl: string} => ({
  id,
  title,
  people: [{role: 'Artist', displayname: artist}],
  primaryimageurl: faker.internet.url()
});

const harvardWorks: readonly HarvardWork[] = [
  {title: null, artist: 'Ana Duarte'},
  {title: 'Boats at Rest', artist: 'Bo Lindqvist'},
  {title: 'The Orchard Wall', artist: 'Chidi Eze'},
  {title: 'Woman Reading', artist: 'Dina Farouk'},
  {title: 'Harbor at Dusk', artist: 'Emil Novak'},
  {title: 'Study of a Hand', artist: 'Fumiko Abe'},
  {title: 'Three Pears', artist: 'Gita Rao'},
  {title: 'The Long Field', artist: 'Hugo Martin'}
];

const harvardInfo: HarvardInfo = {
  totalrecordsperquery: worksPerPage,
  totalrecords: faker.number.int({max: 9999}),
  pages: faker.number.int({max: 999})
};

const harvardPiece = harvardRecord({title: 'The Blue Door', artist: 'Ines Costa'}, 304);

const harvardAllArt = {
  info: harvardInfo,
  records: harvardWorks.map(harvardRecord)
} satisfies HarvardAllArtResponse;

const harvardSuggestions: HarvardSearchResponse = {
  info: harvardInfo,
  records: suggestedTitles.map(title => ({title}))
};

const vamInfo = {record_count: 500, pages: 42, page_size: worksPerPage};

const vamPrimaryTitles = [
  '', 'The Garden Gate', 'Tea Service', 'Lady with a Fan', 'Winter Coat', 'Rose Pattern', 'The Fox and the Crane', 'Sea Chart'
];

const vamPictureNames = ['teapot', 'gate', 'teaService', 'fan', 'coat', 'rose', 'fox', 'chart'];

const vamSearchRecords = vamPrimaryTitles.map((title, index) => ({
  systemNumber: `O${index}`,
  _primaryTitle: title,
  objectType: 'Teapot',
  _primaryMaker: {name: faker.person.fullName()},
  _images: {_iiif_image_base_url: `https://framemark.vam.ac.uk/collections/${vamPictureNames[index]}/`}
}));

const vamAllArt = {info: vamInfo, records: vamSearchRecords} satisfies VAMAllArtResponse;

const vamPiece = {
  record: {
    systemNumber: `O${faker.number.int({min: 1, max: 1000})}`,
    objectType: faker.lorem.word(),
    titles: [{title: faker.lorem.words()}],
    artistMakerPerson: [{name: {text: faker.person.fullName()}}],
    images: ['sword']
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

const clevelandCreators = [
  ['Ana Duarte', 'Bo Lindqvist'], ['Chidi Eze'], ['Dina Farouk'], ['Emil Novak'],
  ['Fumiko Abe'], ['Gita Rao'], ['Hugo Martin'], ['Ines Costa']
];

const clevelandRecords = clevelandCreators.map((creators, index) => ({
  id: 1000 + index,
  title: faker.lorem.words(),
  creators: creators.map(description => ({description})),
  tombstone: faker.lorem.sentence(),
  images: {
    web: {url: `https://cleveland.test/${1000 + index}/web.jpg`, width: '630', height: '893'},
    print: {url: `https://cleveland.test/${1000 + index}/print.jpg`, width: '2398', height: '3400'}
  }
}));

const clevelandAllArt = {info: {total: 82}, data: clevelandRecords} satisfies ClevelandAllArtResponse;

const clevelandPiece = {
  data: {
    id: 94979,
    title: faker.lorem.words(),
    creators: [],
    tombstone: faker.lorem.sentence(),
    images: {web: {url: 'https://cleveland.test/94979/web.jpg', width: '600', height: '400'}}
  }
} satisfies ClevelandArtResponse;

const clevelandPrintOnly = {
  data: {
    id: 94980,
    title: faker.lorem.words(),
    creators: [],
    images: {web: null, print: {url: 'https://cleveland.test/94980/print.jpg', width: '2398', height: '3400'}}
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
    piece: aicPiece,
    pieceAnswer: (piece: AICArt): AICArtResponse => ({data: piece}),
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
