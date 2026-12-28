import {maybe, Maybe, Result, tryCatch} from '@ryandur/sand';
import * as schema from 'schemawax';
import {unions} from '@components/unions';
import {Clock, TimeLeft} from '../clock';
import {keptJson} from '../keptJson';
import type {Opponent} from '../lichess';
import {Game, Side, Square, squares} from '../model';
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

const noSquare = (named: string): never => {
  throw new schema.DecoderError(`No board has a square ${named}`);
};

const square = schema.string.andThen((named): Square =>
  maybe(squares.inOrder.find(each => each === named)).either(found => found, () => noSquare(named)));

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

type WithoutAnId = Omit<LocalGame, 'id'> | Omit<OnlineGame, 'id'>;

// schemawax reads the fields in this order, so a game of another kind is refused before its moves are read
const againstTheComputer = schema.object({
  required: {type: schema.literal('computer'), ...played, level: schema.number, side}, optional: leftOut
}).andThen(({type, level, ...online}): WithoutAnId => ({...online, type: 'online', opponent: {type, level}}));

const againstAPerson = schema.object({
  required: {type: schema.literal('person'), ...played, side}, optional: {...leftOut, name: schema.string}
}).andThen(({type, name, ...online}): WithoutAnId => ({...online, type: 'online', opponent: {type, name}}));

// games kept before there were kinds say none, and were all local
const onThisScreen = schema.object({required: played, optional: {...leftOut, type: schema.literal('local')}})
  .andThen((local): WithoutAnId => ({...local, type: 'local'}));

const written = schema.oneOf(againstTheComputer, againstAPerson, onThisScreen);

const gameIn = (id: string, text: string): Maybe<KeptGame> =>
  keptJson.readBy(written)(text).map((game): KeptGame => ({...game, id}));

type ToWrite = Omit<LocalGame, 'id'> | Omit<OnlineGame, 'id' | 'type' | 'opponent'> & Opponent;

const writtenFor = (game: WithoutAnId): ToWrite =>
  unions.caseOf(game, {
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

const textOf = (browser: Browser, id: string): Result<Maybe<string>, StorageRefusal> =>
  tryCatch(() => maybe(browser.localStorage.getItem(keyOf(id))), (): StorageRefusal => 'blocked');

const holds = (browser: Browser, id: string): Result<boolean, StorageRefusal> =>
  textOf(browser, id).map(text => text.map(() => true).orElse(false));

const oneFrom = (browser: Browser, id: string): Result<Maybe<KeptGame>, StorageRefusal> =>
  textOf(browser, id).map(kept => kept.mBind(text => gameIn(id, text)));

const writeTo = (browser: Browser, {id, ...game}: KeptGame): Result<void, StorageRefusal> =>
  tryCatch(() => browser.localStorage.setItem(keyOf(id), JSON.stringify(writtenFor(game))), storageRefusal.from);

const removeFrom = (browser: Browser, id: string): Result<void, StorageRefusal> =>
  tryCatch(() => browser.localStorage.removeItem(keyOf(id)), (): StorageRefusal => 'blocked');

export const keptGames = {keyOf, readFrom, holds, oneFrom, writeTo, removeFrom};
