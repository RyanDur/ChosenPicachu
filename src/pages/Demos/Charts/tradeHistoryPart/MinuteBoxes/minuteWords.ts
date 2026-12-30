import {Minute} from '../pastMinutes';

export const minuteWords: Record<Minute['kind'], string> = {
  fetched: 'fetched',
  live: 'live',
  dropped: 'fetched, dropped'
};
