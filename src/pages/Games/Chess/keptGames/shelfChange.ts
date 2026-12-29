import {actions} from '@components/store';
import {Result} from '@ryandur/sand';
import {StorageRefusal} from '../storageRefusal';
import {Shelf} from './keptGames';

export type ShelfChange = {readonly type: 'found'; readonly shelf: Result<Shelf, StorageRefusal>};

const change = actions.creatorsOf<ShelfChange>();

export const shelfChange = {
  found: change('found')
};
