import {maybe, Maybe, Result, tryCatch} from '@ryandur/sand';
import {maybes} from '@components/maybes';
import {StorageRefusal, storageRefusal} from '@transport';
import {KeptGame, keptGame} from './keptGame';

export type Shelf = {readonly games: readonly KeptGame[]; readonly unreadable: readonly string[]};

type Browser = {readonly localStorage: Pick<Storage, 'length' | 'key' | 'getItem' | 'setItem' | 'removeItem'>};

type Entry = {readonly id: string; readonly game: Maybe<KeptGame>};

const prefix = 'chess-game:';

const keyOf = (id: string): string => `${prefix}${id}`;

const entriesIn = ({localStorage}: Browser): readonly Entry[] =>
  Array.from({length: localStorage.length}, (_, at) => maybe(localStorage.key(at)).orElse(''))
    .filter(key => key.startsWith(prefix))
    .map(key => {
      const id = key.slice(prefix.length);
      return {id, game: keptGame.readFrom(id, maybe(localStorage.getItem(key)).orElse(''))};
    });

const shelved = (entries: readonly Entry[]): Shelf => ({
  games: [...maybes.valuesIn(entries.map(({game}) => game))]
    .sort((one, other) => other.lastPlayed - one.lastPlayed),
  unreadable: entries.filter(({game}) => game.map(() => false).orElse(true)).map(({id}) => id)
});

const readFrom = (browser: Browser): Result<Shelf, StorageRefusal> =>
  tryCatch(() => shelved(entriesIn(browser)), (): StorageRefusal => 'blocked');

const keptText = (browser: Browser, id: string): Result<Maybe<string>, StorageRefusal> =>
  tryCatch(() => maybe(browser.localStorage.getItem(keyOf(id))), (): StorageRefusal => 'blocked');

const holds = (browser: Browser, id: string): Result<boolean, StorageRefusal> =>
  keptText(browser, id).map(text => text.map(() => true).orElse(false));

const oneFrom = (browser: Browser, id: string): Result<Maybe<KeptGame>, StorageRefusal> =>
  keptText(browser, id).map(kept => kept.mBind(text => keptGame.readFrom(id, text)));

const writeTo = (browser: Browser, game: KeptGame): Result<void, StorageRefusal> =>
  tryCatch(() => browser.localStorage.setItem(keyOf(game.id), keptGame.textOf(game)), storageRefusal.from);

const removeFrom = (browser: Browser, id: string): Result<void, StorageRefusal> =>
  tryCatch(() => browser.localStorage.removeItem(keyOf(id)), (): StorageRefusal => 'blocked');

export const keptGames = {keyOf, readFrom, holds, oneFrom, writeTo, removeFrom};
