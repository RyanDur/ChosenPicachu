import {createContext} from 'react';
import {failure, Maybe, nothing, Result} from '@ryandur/sand';
import {NotKept, Shelf} from './keptGames';
import {KeptShelf} from './keptShelf';

export type TheShelf = Pick<KeptShelf, 'keep' | 'onPlayedElsewhere'> & {readonly read: Maybe<Result<Shelf, NotKept>>};

export const TheShelf = createContext<TheShelf>({
  read: nothing(),
  keep: () => failure('blocked'),
  onPlayedElsewhere: () => () => undefined
});
