import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ListedPartsContext} from './listedPartsContext';
import type {PartsGroup} from './partsListed';

export const useListedParts = (): readonly PartsGroup[] =>
  maybe(useContext(ListedPartsContext)).either(parts => parts, () => {
    throw new Error('useListedParts is read outside ListedPartsContext');
  });
