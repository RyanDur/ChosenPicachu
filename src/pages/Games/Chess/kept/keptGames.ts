import {maybe, Maybe, Result, tryCatch} from '@ryandur/sand';
import * as schema from 'schemawax';
import {Game, squares} from '../model';

export type KeptGame = Pick<Game, 'moves' | 'ending'> & {readonly id: string; readonly lastPlayed: number};

export type StorageRefusal = 'blocked' | 'full';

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
  optional: {ending}
});

const gameIn = (id: string, text: string): Maybe<KeptGame> =>
  tryCatch((): unknown => JSON.parse(text), () => undefined)
    .map(parsed => maybe(written.decode(parsed)).map((game): KeptGame => ({id, ...game})))
    .orElse(maybe<KeptGame>(undefined));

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

const whyNotKept = (thrown: unknown): StorageRefusal =>
  thrown instanceof DOMException && thrown.name === 'QuotaExceededError' ? 'full' : 'blocked';

const writeTo = (browser: Browser, {id, ...game}: KeptGame): Result<void, StorageRefusal> =>
  tryCatch(() => browser.localStorage.setItem(keyOf(id), JSON.stringify(game)), whyNotKept);

const removeFrom = (browser: Browser, id: string): Result<void, StorageRefusal> =>
  tryCatch(() => browser.localStorage.removeItem(keyOf(id)), (): StorageRefusal => 'blocked');

export const keptGames = {keyOf, readFrom, writeTo, removeFrom};
