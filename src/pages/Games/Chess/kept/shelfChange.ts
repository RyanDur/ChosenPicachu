import {Result} from '@ryandur/sand';
import {StorageRefusal} from '../storageRefusal';
import {Shelf} from './keptGames';

export type ShelfChange = {readonly type: 'found'; readonly shelf: Result<Shelf, StorageRefusal>};

export const shelfChange = {
  found: (shelf: Result<Shelf, StorageRefusal>): ShelfChange => ({type: 'found', shelf})
};
