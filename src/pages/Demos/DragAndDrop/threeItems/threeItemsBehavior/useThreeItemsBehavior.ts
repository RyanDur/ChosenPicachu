import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {ThreeItemsBehavior} from './threeItemsBehavior';
import {ThreeItemsBehaviorContext} from './threeItemsBehaviorContext';

export const useThreeItemsBehavior = (): ThreeItemsBehavior =>
  maybe(useContext(ThreeItemsBehaviorContext)).either(behavior => behavior, () => {
    throw new Error('useThreeItemsBehavior is read outside ThreeItemsBehaviorContext');
  });
