import {maybe, Maybe, Result, tryCatch} from '@ryandur/sand';
import * as schema from 'schemawax';
import {unions} from '@components/unions';
import {Clock, TimeLeft} from '../clock';
import {keptJson} from '../keptJson';
import type {Opponent} from '../lichess';
import {Game, Side, squares} from '../model';
import {StorageRefusal, storageRefusal} from '../storageRefusal';

export type GameKind = {readonly type: 'local'; readonly clock?: Clock} | {
  readonly type: 'online';
  readonly opponent: Opponent;
  readonly side: Side;
  readonly clock?: Clock;
};

export type PlayedGame = GameKind & Pick<Game, 'moves' | 'ending'> & {
  readonly id: string;
  readonly lastPlayed: number;
  readonly timeLeft?: TimeLeft;
};

export type KeptGame = PlayedGame & {readonly owner?: string};

type LocalGame = Extract<KeptGame, {type: 'local'}>;

type OnlineGame = Extract<KeptGame, {type: 'online'}>;

export type Shelf = {readonly games: readonly KeptGame[]; readonly unreadable: readonly string[]};

type Browser = {readonly localStorage: Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>};

type Entry = {readonly id: string; readonly game: Maybe<KeptGame>};

const prefix = 'chess-game:';

const keyOf = (id: string): string => `${prefix}${id}`;

const square = schema.literalUnion(...squares.inOrder);

const move = schema.object({
  required: {from: square, to: square},
  optional: {becomes: schema.literalUnion('queen', 'rook', 'bishop', 'knight')}
});

const side = schema.literalUnion('white', 'black');

const ending = schema.oneOf(
  schema.object({required: {type: schema.literal('resigned'), side}}),
  schema.object({required: {type: schema.literal('drawn')}}),
  schema.object({required: {type: schema.literal('drawClaimed')}}),
  schema.object({required: {type: schema.literal('checkmated'), side}}),
  schema.object({required: {type: schema.literal('stalemated')}}),
  schema.object({required: {type: schema.literal('ranOutOfTime'), side, isDrawn: schema.boolean}}),
  schema.object({required: {type: schema.literal('drawnWithNoReason')}}),
  schema.object({required: {type: schema.literal('calledOff')}}),
  schema.object({required: {type: schema.literal('over')}, optional: {winner: side}})
);

const played = {lastPlayed: schema.number, moves: schema.array(move)};

const clock = schema.oneOf(
  schema.object({required: {
    type: schema.literal('wholeGame'),
    amount: schema.number,
    unit: schema.literalUnion('seconds', 'minutes', 'hours'),
    secondsAdded: schema.number
  }}),
  schema.object({required: {type: schema.literal('eachMove'), days: schema.number}})
);

const timeLeft = schema.object({required: {white: schema.number, black: schema.number}});

const leftOut = {ending, clock, timeLeft, owner: schema.string};

// games kept before there were kinds say none, and were all local
const written = schema.oneOf(
  schema.object({required: {...played, type: schema.literal('computer'), level: schema.number, side}, optional: leftOut}),
  schema.object({
    required: {...played, type: schema.literal('person'), side}, optional: {...leftOut, name: schema.string}
  }),
  schema.object({required: played, optional: {...leftOut, type: schema.literal('local')}})
);

type Written = schema.Output<typeof written>;

const keptAs = (id: string, game: Written): KeptGame => {
  if (game.type === 'computer') {
    const {type, level, ...online} = game;
    return {...online, id, type: 'online', opponent: {type, level}};
  }
  if (game.type === 'person') {
    const {type, name, ...online} = game;
    return {...online, id, type: 'online', opponent: {type, name}};
  }
  return {...game, id, type: 'local'};
};

const gameIn = (id: string, text: string): Maybe<KeptGame> =>
  keptJson.readBy(written)(text).map(game => keptAs(id, game));

type ToWrite = Omit<LocalGame, 'id'> | Omit<OnlineGame, 'id' | 'type' | 'opponent'> & Opponent;

const writtenFor = (game: Omit<LocalGame, 'id'> | Omit<OnlineGame, 'id'>): ToWrite =>
  unions.caseOf(game, 'type', {
    local: (local): ToWrite => local,
    online: ({opponent, ...online}): ToWrite => ({...online, ...opponent})
  });

const entriesIn = ({localStorage}: Browser): readonly Entry[] =>
  Array.from({length: localStorage.length}, (_, at) => maybe(localStorage.key(at)).orElse(''))
    .filter(key => key.startsWith(prefix))
    .map(key => {
      const id = key.slice(prefix.length);
      return {id, game: gameIn(id, maybe(localStorage.getItem(key)).orElse(''))};
    });

const shelved = (entries: readonly Entry[]): Shelf => ({
  games: entries
    .flatMap(({game}) => game.map(found => [found]).orElse([]))
    .sort((one, other) => other.lastPlayed - one.lastPlayed),
  unreadable: entries.filter(({game}) => game.map(() => false).orElse(true)).map(({id}) => id)
});

const readFrom = (browser: Browser): Result<Shelf, StorageRefusal> =>
  tryCatch(() => shelved(entriesIn(browser)), (): StorageRefusal => 'blocked');

const writeTo = (browser: Browser, {id, ...game}: KeptGame): Result<void, StorageRefusal> =>
  tryCatch(() => browser.localStorage.setItem(keyOf(id), JSON.stringify(writtenFor(game))), storageRefusal.from);

const removeFrom = (browser: Browser, id: string): Result<void, StorageRefusal> =>
  tryCatch(() => browser.localStorage.removeItem(keyOf(id)), (): StorageRefusal => 'blocked');

export const keptGames = {keyOf, readFrom, writeTo, removeFrom};
