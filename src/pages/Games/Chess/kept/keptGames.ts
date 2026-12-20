import {maybe, Maybe, Result, tryCatch} from '@ryandur/sand';
import * as schema from 'schemawax';
import {keptJson} from '../keptJson';
import {Game, squares} from '../model';
import {StorageRefusal, storageRefusal} from '../storageRefusal';

export type KeptGame = Pick<Game, 'moves' | 'ending'> & {
  readonly id: string;
  readonly lastPlayed: number;
  readonly owner?: string;
};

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

const ending = schema.oneOf(
  schema.object({required: {type: schema.literal('resigned'), side: schema.literalUnion('white', 'black')}}),
  schema.object({required: {type: schema.literal('drawn')}}),
  schema.object({required: {type: schema.literal('drawClaimed')}})
);

const written = schema.object({
  required: {lastPlayed: schema.number, moves: schema.array(move)},
  optional: {ending, owner: schema.string}
});

const gameIn = (id: string, text: string): Maybe<KeptGame> =>
  keptJson.readBy(written)(text).map((game): KeptGame => ({id, ...game}));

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
  tryCatch(() => browser.localStorage.setItem(keyOf(id), JSON.stringify(game)), storageRefusal.from);

const removeFrom = (browser: Browser, id: string): Result<void, StorageRefusal> =>
  tryCatch(() => browser.localStorage.removeItem(keyOf(id)), (): StorageRefusal => 'blocked');

export const keptGames = {keyOf, readFrom, writeTo, removeFrom};
