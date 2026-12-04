import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ThreeItemsRule} from './three-items-rule';

export const useThreeItemsRule = (): ThreeItemsRule =>
  maybe(useContext(ThreeItemsRule)).either(rule => rule, () => {
    throw new Error('useThreeItemsRule is read outside ThreeItemsRule');
  });
