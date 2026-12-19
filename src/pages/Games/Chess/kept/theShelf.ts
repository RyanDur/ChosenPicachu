import {createContext} from 'react';
import {failure, Maybe, nothing, Result} from '@ryandur/sand';
import {Shelf, StorageRefusal} from './keptGames';
import {KeptShelf} from './keptShelf';

export type TheShelf = Pick<KeptShelf, 'keep' | 'remove' | 'onPlayedElsewhere'> & {
  readonly read: Maybe<Result<Shelf, StorageRefusal>>;
};

export const TheShelf = createContext<TheShelf>({
  read: nothing(),
  keep: () => failure('blocked'),
  remove: () => failure('blocked'),
  onPlayedElsewhere: () => () => undefined
});
