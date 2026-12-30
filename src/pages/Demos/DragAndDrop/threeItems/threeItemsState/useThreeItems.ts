import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ThreeItemsContext, HeldThreeItems} from './threeItemsContext';

export const useThreeItems = (): HeldThreeItems => maybe(useContext(ThreeItemsContext)).either(held => held, () => {
  throw new Error('useThreeItems is read outside ThreeItemsProvider');
});
