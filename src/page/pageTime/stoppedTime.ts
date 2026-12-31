import {Clock} from './browserClock';
import {PageTime, pageTime} from './pageTime';

const stoppedClock: Clock = {now: () => 0, after: () => () => undefined, every: () => () => undefined};

export const stoppedTime: PageTime = pageTime.from({clock: stoppedClock, timeZone: 'UTC'});
