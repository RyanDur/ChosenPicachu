import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ThreeItemsBehavior} from './three-items-behavior';

export const useThreeItemsBehavior = (): ThreeItemsBehavior =>
  maybe(useContext(ThreeItemsBehavior)).either(behavior => behavior, () => {
    throw new Error('useThreeItemsBehavior is read outside ThreeItemsBehavior');
  });
