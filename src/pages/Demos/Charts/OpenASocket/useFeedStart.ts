import {useContext} from 'react';
import {maybe} from '@ryandur/sand';
import {FeedStart} from './feed-start';

export const useFeedStart = (): number => maybe(useContext(FeedStart)).either(start => start, () => {
  throw new Error('useFeedStart is read outside FeedStart');
});
