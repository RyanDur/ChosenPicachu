import {Minute} from '../thePast';

export const minuteWords: Record<Minute['kind'], string> = {
  fetched: 'fetched',
  live: 'live',
  dropped: 'fetched, dropped'
};
