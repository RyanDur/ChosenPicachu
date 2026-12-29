import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {CurrentPart} from './currentPart';

export const useCurrentPart = (): CurrentPart => maybe(useContext(CurrentPart)).either(part => part, () => {
  throw new Error('useCurrentPart is read outside CurrentPart');
});
