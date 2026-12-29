import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ThreeItemsKept} from './threeItemsKept';

export const useThreeItems = (): ThreeItemsKept => maybe(useContext(ThreeItemsKept)).either(kept => kept, () => {
  throw new Error('useThreeItems is read outside ThreeItemsProvider');
});
