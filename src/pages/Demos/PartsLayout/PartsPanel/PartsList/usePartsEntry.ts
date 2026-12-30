import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {PartsEntryContext} from './partsEntryContext';
import type {PartsEntry} from '../../partsIndex';

export const usePartsEntry = (): PartsEntry => maybe(useContext(PartsEntryContext)).either(entry => entry, () => {
  throw new Error('usePartsEntry is read outside PartsEntryContext');
});
