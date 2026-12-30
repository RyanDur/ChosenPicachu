import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ThreeItemsContext, ThreeItemsStore} from './threeItemsContext';

export const useThreeItems = (): ThreeItemsStore => maybe(useContext(ThreeItemsContext)).either(store => store, () => {
  throw new Error('useThreeItems is read outside ThreeItemsProvider');
});
