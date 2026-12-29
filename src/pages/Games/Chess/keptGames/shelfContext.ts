import {createContext} from 'react';
import {failure, Maybe, nothing, Result} from '@ryandur/sand';
import {StorageRefusal} from '../storageRefusal';
import {Shelf} from './keptGames';
import {KeptShelf} from './keptShelf';

export type HeldShelf = Pick<KeptShelf, 'canBeRead' | 'keep' | 'copy' | 'remove' | 'onPlayedElsewhere'> & {
  readonly read: Maybe<Result<Shelf, StorageRefusal>>;
};

export const ShelfContext = createContext<HeldShelf>({
  read: nothing(),
  canBeRead: () => false,
  keep: () => failure('blocked'),
  copy: () => failure('blocked'),
  remove: () => failure('blocked'),
  onPlayedElsewhere: () => () => undefined
});
