import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {OpeningMessageCountContext} from '../openingMessageCountContext';

export const useOpeningMessageCount = (): number =>
  maybe(useContext(OpeningMessageCountContext)).either(start => start, () => {
    throw new Error('useOpeningMessageCount is read outside OpeningMessageCountContext');
  });
