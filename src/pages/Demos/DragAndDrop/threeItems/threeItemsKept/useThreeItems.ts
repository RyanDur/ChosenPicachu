import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ThreeItemsContext, ThreeItemsKept} from './threeItemsContext';

export const useThreeItems = (): ThreeItemsKept => maybe(useContext(ThreeItemsContext)).either(kept => kept, () => {
  throw new Error('useThreeItems is read outside ThreeItemsProvider');
});
