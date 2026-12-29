import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ListedPartsContext} from './listedPartsContext';
import type {ListedParts} from './partsListed';

export const useListedParts = (): ListedParts =>
  maybe(useContext(ListedPartsContext)).either(parts => parts, () => {
    throw new Error('useListedParts is read outside ListedPartsContext');
  });
