import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ThreeItemsRules} from './three-items-rules';

export const useThreeItemsRules = (): ThreeItemsRules =>
  maybe(useContext(ThreeItemsRules)).either(rules => rules, () => {
    throw new Error('useThreeItemsRules is read outside ThreeItemsRules');
  });
