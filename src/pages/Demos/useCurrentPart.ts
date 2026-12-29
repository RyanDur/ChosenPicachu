import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {CurrentPart, CurrentPartContext} from './currentPartContext';

export const useCurrentPart = (): CurrentPart => maybe(useContext(CurrentPartContext)).either(part => part, () => {
  throw new Error('useCurrentPart is read outside CurrentPartContext');
});
