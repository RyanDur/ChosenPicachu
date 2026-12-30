import {PageTime, pageTime} from './pageTime';

export const stillTime: PageTime = pageTime.from({now: () => 0, timeZone: 'UTC'});
