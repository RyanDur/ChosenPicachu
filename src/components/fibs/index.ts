import {store} from '@components/store';

type Roll = () => number;

type Rolled = {readonly type: 'rolled'};

type Reseeded = {readonly type: 'reseeded'; readonly roll: Roll};

type CardDealt = {readonly type: 'cardDealt'};

type DeckShuffled<Card> = {readonly type: 'deckShuffled'; readonly cards: readonly Card[]};

type DeckChange<Card> = CardDealt | DeckShuffled<Card>;

const rolled = (): Rolled => ({type: 'rolled'});

const reseeded = (roll: Roll): Reseeded => ({type: 'reseeded', roll});

const cardDealt = (): CardDealt => ({type: 'cardDealt'});

const deckShuffled = <Card>(cards: readonly Card[]): DeckShuffled<Card> => ({type: 'deckShuffled', cards});

const hashOf = (phrase: string): number =>
  Array.from({length: phrase.length}, (_, at) => phrase.charCodeAt(at))
    .reduce((hash, code) => Math.imul(hash ^ code, 0x01000193), 0x811c9dc5) >>> 0;

const stepped = (position: number): number => (position + 0x6d2b79f5) >>> 0;

const mixed = (position: number): number => {
  const first = Math.imul(position ^ (position >>> 15), 1 | position);
  const second = (first + Math.imul(first ^ (first >>> 7), 61 | first)) ^ first;
  return ((second ^ (second >>> 14)) >>> 0) / 4294967296;
};

const rollFrom = (start: number): Roll => {
  const position = store<number, Rolled>({slice: {initial: start, reduce: stepped}});
  return () => {
    position.dispatch(rolled());
    return mixed(position.state);
  };
};

const rollInUse = store<Roll, Reseeded>({
  slice: {initial: rollFrom(Math.floor(Math.random() * 0xffffffff)), reduce: (_, {roll}) => roll}
});

const dealing = <Card>(cards: readonly Card[], change: DeckChange<Card>): readonly Card[] =>
  change.type === 'cardDealt' ? cards.slice(1) : change.cards;

const firstNames = ['Ada', 'Alan', 'Basil', 'Clara', 'Dora', 'Edsger', 'Elena', 'Felix', 'Grace', 'Hedy',
  'Igor', 'Iris', 'Jun', 'Kai', 'Lena', 'Marco', 'Nadia', 'Otto', 'Priya', 'Quinn',
  'Rosa', 'Sami', 'Tessa', 'Umar', 'Vera', 'Wren', 'Yuki', 'Zane'];

const lastNames = ['Alder', 'Barnes', 'Castell', 'Duarte', 'Egret', 'Fontaine', 'Grover', 'Hale', 'Ibarra', 'Jensen',
  'Katz', 'Lindgren', 'Mori', 'Novak', 'Okafor', 'Petrov', 'Quill', 'Reyes', 'Sato', 'Thorne',
  'Ueda', 'Vance', 'Whitfield', 'Ximenes', 'Young', 'Zeller'];

const cities = ['Ashford', 'Brookmere', 'Caldwell', 'Dunmore', 'Eastvale', 'Fernley', 'Graniteville', 'Harborton',
  'Inverness', 'Junction City', 'Kingsford', 'Lakewood', 'Maplewood', 'Northfield', 'Oakhurst', 'Pinecrest',
  'Quarry Bay', 'Ridgeline', 'Silverton', 'Thornbury', 'Umberland', 'Vista Grande', 'Westbrook', 'Yardley'];

const streets = ['Alder Lane', 'Birch Street', 'Cedar Avenue', 'Dogwood Drive', 'Elm Court', 'Foxglove Way',
  'Garnet Road', 'Hawthorn Place', 'Ironwood Trail', 'Juniper Boulevard', 'Kestrel Row', 'Laurel Crescent',
  'Magnolia Terrace', 'Nettle Path', 'Orchard Grove', 'Poplar Walk', 'Quince Street', 'Rowan Ridge',
  'Sycamore Close', 'Tamarack Bend', 'Vine Hollow', 'Willow Reach'];

const states = ['AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS',
  'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY',
  'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY'];

const words = ['amber', 'anchor', 'basalt', 'beacon', 'briar', 'cairn', 'cedar', 'cinder', 'cobble', 'crest',
  'dapple', 'delta', 'drift', 'ember', 'fathom', 'fern', 'flint', 'garnet', 'glade', 'grove',
  'harbor', 'heather', 'hollow', 'inlet', 'juniper', 'keel', 'lantern', 'ledge', 'lichen', 'marrow',
  'meadow', 'mica', 'moss', 'north', 'oakum', 'onyx', 'pebble', 'pine', 'quarry', 'quill',
  'ridge', 'river', 'saddle', 'shale', 'slate', 'spruce', 'summit', 'thicket', 'timber', 'tundra',
  'umber', 'vale', 'willow', 'wren'];

const phrases = ['The quarterly numbers land on Thursday.',
  'A new exhibit opens in the west wing.',
  'The harbor bridge closes for repairs tonight.',
  'Volunteers wanted for the river cleanup.',
  'The night market returns this weekend.',
  'Storm watch lifted along the coast.',
  'Library hours extend through the summer.',
  'The ferry schedule changes on Monday.',
  'City council approves the greenway plan.',
  'The orchard festival sells out again.',
  'Trail crews reopen the ridge path.',
  'The observatory hosts a public viewing.'];

const catchPhrases = ['Sorted where you stand.',
  'Numbers that keep themselves.',
  'The order you meant.',
  'Live by the window.',
  'Every seat accounted for.',
  'Drag it like you mean it.',
  'The table that never sleeps.',
  'Fresh rows, no refresh.'];

const quotes = ['Simplicity is the whole of the craft.',
  'A small thing, well kept, outlasts a great thing neglected.',
  'The best measurement is the one you only take once.',
  'What moves should say where it came from.',
  'Order is a promise you keep in public.',
  'The quiet feature is the finished one.'];

const news: readonly string[] = [...phrases, ...catchPhrases, ...quotes];

type Draws = {
  readonly rand: <Card>(pool: readonly Card[]) => Card;
  readonly randNumber: (range: {min: number; max: number}) => number;
  readonly randParagraph: () => string;
  readonly decked: <Card>(pool: readonly Card[]) => () => Card;
  readonly wordDeck: () => () => string;
  readonly randSentence: () => string;
  readonly randBetweenDate: (span: {from: Date; to: Date}) => Date;
  readonly randFirstName: () => string;
  readonly randLastName: () => string;
  readonly randCity: () => string;
  readonly randStreetName: () => string;
  readonly randStateAbbr: () => string;
  readonly randZipCode: () => string;
  readonly randEmail: () => string;
};

const drawsWith = (roll: Roll): Draws => {
  const rand = <Card>(pool: readonly Card[]): Card => pool[Math.floor(roll() * pool.length)];
  const randNumber = ({min, max}: {min: number; max: number}): number => min + Math.floor(roll() * (max - min + 1));
  // a random comparator leaves the order to each engine's sort, so a seed would deal Node one deck and Firefox another
  const swapped = <Card>(cards: readonly Card[], at: number, other: number): readonly Card[] =>
    cards.map((card, place) => place === at ? cards[other] : place === other ? cards[at] : card);
  const shuffled = <Card>(pool: readonly Card[]): readonly Card[] =>
    Array.from({length: Math.max(pool.length - 1, 0)}, (_, step) => pool.length - 1 - step)
      .reduce((cards, at) => swapped(cards, at, Math.floor(roll() * (at + 1))), pool);
  const decked = <Card>(pool: readonly Card[]): () => Card => {
    const deck = store<readonly Card[], DeckChange<Card>>({slice: {initial: [], reduce: dealing}});
    return () => {
      deck.dispatch(deck.state.length > 1 ? cardDealt() : deckShuffled(shuffled(pool)));
      return deck.state[0];
    };
  };
  const randWord = (): string => rand(words);
  const randSentence = (): string => {
    const [head, ...rest] = Array.from({length: randNumber({min: 6, max: 12})}, randWord);
    return `${head[0].toUpperCase()}${head.slice(1)} ${rest.join(' ')}.`;
  };
  const randParagraph = (): string => Array.from({length: randNumber({min: 3, max: 6})}, randSentence).join(' ');
  return {
    rand, randNumber, randParagraph, decked, randSentence,
    wordDeck: () => decked(words),
    randBetweenDate: ({from, to}) => new Date(from.getTime() + roll() * (to.getTime() - from.getTime())),
    randFirstName: decked(firstNames),
    randLastName: decked(lastNames),
    randCity: () => rand(cities),
    randStreetName: () => rand(streets),
    randStateAbbr: () => rand(states),
    randZipCode: () => String(randNumber({min: 10000, max: 99999})),
    randEmail: () => `${rand(firstNames).toLowerCase()}.${rand(lastNames).toLowerCase()}@example.com`
  };
};

export const fibs = {
  seeded: (phrase: string): Draws => drawsWith(rollFrom(hashOf(phrase))),
  shared: drawsWith(() => rollInUse.state()),
  seed: (phrase: string): void => rollInUse.dispatch(reseeded(rollFrom(hashOf(phrase)))),
  news
};
