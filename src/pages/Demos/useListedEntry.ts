import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ListedEntry} from './listedEntry';
import type {PartsEntry} from './parts-listed';

export const useListedEntry = (): PartsEntry => maybe(useContext(ListedEntry)).either(entry => entry, () => {
  throw new Error('useListedEntry is read outside ListedEntry');
});
