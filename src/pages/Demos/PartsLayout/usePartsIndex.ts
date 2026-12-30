import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {PartsIndexContext} from './partsIndexContext';
import type {PartsIndex} from './partsIndex';

export const usePartsIndex = (): PartsIndex =>
  maybe(useContext(PartsIndexContext)).either(parts => parts, () => {
    throw new Error('usePartsIndex is read outside PartsIndexContext');
  });
