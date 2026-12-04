import {Minute} from './the-past';

export const minuteWords: Record<Minute['kind'], string> = {
  fetched: 'fetched',
  live: 'live',
  dropped: 'fetched, dropped'
};
