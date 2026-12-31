import {steppedClock} from '@__test_support/steppedClock';
import {zoneNamed} from '@components/dates/__test_support';
import {browserClock} from '../browserClock';
import {PageTime, pageTime} from '../pageTime';

type HeldTime = {readonly time: PageTime; readonly movesTo: (moment: string) => void};

const heldIn = (timeZone: string, opened: string): HeldTime => {
  let now = Date.parse(opened);
  return {
    time: pageTime.from({clock: {...browserClock, now: () => now}, timeZone: zoneNamed(timeZone)}),
    movesTo: moment => {
      now = Date.parse(moment);
    }
  };
};

type SteppedTime = {readonly time: PageTime; readonly passes: (milliseconds: number) => Promise<void>};

const stepped = (): SteppedTime => {
  const {clock, passes} = steppedClock();
  return {time: pageTime.from({clock, timeZone: 'UTC'}), passes};
};

export const readerTime = {
  in: (timeZone: string): PageTime => pageTime.from({clock: browserClock, timeZone: zoneNamed(timeZone)}),
  heldIn,
  stepped
};
