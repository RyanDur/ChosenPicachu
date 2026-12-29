import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {OpeningMessageCount} from '../openingMessageCount';

export const useOpeningMessageCount = (): number =>
  maybe(useContext(OpeningMessageCount)).either(start => start, () => {
    throw new Error('useOpeningMessageCount is read outside OpeningMessageCount');
  });
