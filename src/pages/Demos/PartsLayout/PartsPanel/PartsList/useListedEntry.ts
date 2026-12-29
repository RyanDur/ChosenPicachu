import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ListedEntryContext} from './listedEntryContext';
import type {PartsEntry} from '../../partsListed';

export const useListedEntry = (): PartsEntry => maybe(useContext(ListedEntryContext)).either(entry => entry, () => {
  throw new Error('useListedEntry is read outside ListedEntryContext');
});
