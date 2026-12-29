import {actions, reducers, store} from '@components/store';

type Roll = () => number;

type Rolled = {readonly type: 'rolled'};

type Reseeded = {readonly type: 'reseeded'; readonly roll: Roll};

type CardDealt = {readonly type: 'cardDealt'};

type DeckShuffled<Card> = {readonly type: 'deckShuffled'; readonly cards: readonly Card[]};

type DeckChange<Card> = CardDealt | DeckShuffled<Card>;

const rolled = actions.creatorsOf<Rolled>()('rolled');

const reseeded = actions.creatorsOf<Reseeded>()('reseeded');

const cardDealt = actions.creatorsOf<CardDealt>()('cardDealt');

const deckShuffled = <Card>(cards: readonly Card[]) =>
  actions.creatorsOf<DeckShuffled<Card>>()('deckShuffled')({cards});

const hashOf = (phrase: string): number =>
  Array.from({length: phrase.length}, (_, at) => phrase.charCodeAt(at))
    .reduce((hash, code) => Math.imul(hash ^ code, 0x01000193), 0x811c9dc5) >>> 0;

const stepped = (state: number): number => (state + 0x6d2b79f5) >>> 0;

const mixed = (state: number): number => {
  const first = Math.imul(state ^ (state >>> 15), 1 | state);
  const second = (first + Math.imul(first ^ (first >>> 7), 61 | first)) ^ first;
  return ((second ^ (second >>> 14)) >>> 0) / 4294967296;
};

const rollFrom = (start: number): Roll => {
  const rolling = store<number, Rolled>({slice: {initial: start, reduce: stepped}});
  return () => {
    rolling.dispatch(rolled());
    return mixed(rolling.state);
  };
};

const rollInUse = store<Roll, Reseeded>({
  slice: {initial: rollFrom(Math.floor(Math.random() * 0xffffffff)), reduce: (_, {roll}) => roll}
});

const dealing = <Card>() => reducers.from<readonly Card[], DeckChange<Card>>({
  cardDealt: (cards): readonly Card[] => cards.slice(1),
  deckShuffled: (_, {cards}): readonly Card[] => cards
});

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
  readonly pick: <Card>(pool: readonly Card[]) => Card;
  readonly numberBetween: (bounds: {min: number; max: number}) => number;
  readonly paragraph: () => string;
  readonly decked: <Card>(pool: readonly Card[]) => () => Card;
  readonly wordDeck: () => () => string;
  readonly sentence: () => string;
  readonly dateBetween: (between: {from: Date; to: Date}) => Date;
};

const drawsWith = (roll: Roll): Draws => {
  const pick = <Card>(pool: readonly Card[]): Card => pool[Math.floor(roll() * pool.length)];
  const numberBetween = ({min, max}: {min: number; max: number}): number => min + Math.floor(roll() * (max - min + 1));
  // a random comparator leaves the order to each engine's sort, so a seed would deal Node one deck and Firefox another
  const swapped = <Card>(cards: readonly Card[], at: number, other: number): readonly Card[] =>
    cards.map((card, place) => place === at ? cards[other] : place === other ? cards[at] : card);
  const shuffled = <Card>(pool: readonly Card[]): readonly Card[] =>
    Array.from({length: Math.max(pool.length - 1, 0)}, (_, step) => pool.length - 1 - step)
      .reduce((cards, at) => swapped(cards, at, Math.floor(roll() * (at + 1))), pool);
  const awayFrom = <Card>(dealt: Card | undefined, cards: readonly Card[]): readonly Card[] =>
    cards.length > 1 && cards[0] === dealt ? swapped(cards, 0, 1) : cards;
  const decked = <Card>(pool: readonly Card[]): () => Card => {
    const deck = store<readonly Card[], DeckChange<Card>>({slice: {initial: [], reduce: dealing<Card>()}});
    return () => {
      deck.dispatch(deck.state.length > 1 ? cardDealt() : deckShuffled(awayFrom(deck.state[0], shuffled(pool))));
      return deck.state[0];
    };
  };
  const word = (): string => pick(words);
  const sentence = (): string => {
    const [head, ...rest] = Array.from({length: numberBetween({min: 6, max: 12})}, word);
    return `${head[0].toUpperCase()}${head.slice(1)} ${rest.join(' ')}.`;
  };
  const paragraph = (): string => Array.from({length: numberBetween({min: 3, max: 6})}, sentence).join(' ');
  return {
    pick, numberBetween, paragraph, decked, sentence,
    wordDeck: () => decked(words),
    dateBetween: ({from, to}) => new Date(from.getTime() + roll() * (to.getTime() - from.getTime()))
  };
};

export const fibs = {
  seeded: (phrase: string): Draws => drawsWith(rollFrom(hashOf(phrase))),
  shared: drawsWith(() => rollInUse.state()),
  seed: (phrase: string): void => rollInUse.dispatch(reseeded({roll: rollFrom(hashOf(phrase))})),
  news
};
